"use server";

import { and, eq, gt } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db, pixCharges, resellers, suppliers } from "@/db";
import { fail, run } from "@/lib/action";
import { requireReseller, requireSupplier } from "@/lib/auth";
import { settleCharge } from "@/lib/payments/confirm";
import { createCharge, GatewayError, mpAccount, PROVIDER_LABEL, twoRMissing, type Payer, type Provider } from "@/lib/payments/providers";
import { clientIp } from "@/lib/rate-limit";
import { open, seal } from "@/lib/secret-box";

/* ---------------- fornecedor: conectar gateway ---------------- */

export async function savePaymentGateway(input: { provider: Provider | null; secret: string }) {
  return run(async () => {
    const { supplier } = await requireSupplier();
    const provider = input.provider;
    if (provider !== null && provider !== "MERCADOPAGO" && provider !== "TWORPAY") fail("Escolha um serviço.");
    if (!provider) {
      await db.update(suppliers).set({ payProvider: null, payCredentials: null, payAccountLabel: null }).where(eq(suppliers.id, supplier.id));
      revalidatePath("/f/configuracoes");
      return;
    }
    const secret = String(input.secret ?? "").trim();
    const keepOld = !secret && supplier.payProvider === provider && !!supplier.payCredentials;
    if (!secret && !keepOld) fail(provider === "MERCADOPAGO" ? "Cole o Access Token do Mercado Pago." : "Cole a merchant_key da 2RPay.");
    if (secret && (secret.length < 10 || secret.length > 500 || /\s/.test(secret))) fail("Chave inválida. Copie de novo, sem espaços.");
    let label = supplier.payAccountLabel;
    if (secret) {
      try {
        label = provider === "MERCADOPAGO" ? await mpAccount(secret) : `2RPay: chave final ${secret.slice(-4)}`;
      } catch (e) {
        fail(e instanceof GatewayError ? e.message : "Não foi possível validar a chave agora.");
      }
    }
    await db
      .update(suppliers)
      .set({ payProvider: provider, ...(secret ? { payCredentials: seal(secret) } : {}), payAccountLabel: label })
      .where(eq(suppliers.id, supplier.id));
    revalidatePath("/f/configuracoes");
  }, input.provider ? "Pagamento automático conectado" : "Pagamento automático desligado");
}

/* ---------------- revendedor: gerar e acompanhar PIX ---------------- */

const payerSchema = z
  .object({
    document: z.string().trim().max(20).optional(),
    zipCode: z.string().trim().max(10).optional(),
    address: z.string().trim().max(120).optional(),
    addressNumber: z.string().trim().max(15).optional(),
    neighborhood: z.string().trim().max(80).optional(),
    city: z.string().trim().max(80).optional(),
    state: z.string().trim().max(2).optional(),
    phone: z.string().trim().max(20).optional(),
  })
  .optional();

function notifyUrl(supplierId: string, provider: Provider) {
  const host = process.env.CANONICAL_HOST || process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (!host) return null;
  return `https://${host}/api/pay/webhook/${supplierId}?p=${provider === "MERCADOPAGO" ? "mp" : "2r"}`;
}

export async function createPixCharge(input: { amount: number; payer?: z.infer<typeof payerSchema> }) {
  return run(async () => {
    const { reseller, supplier, user } = await requireReseller();
    const provider = supplier.payProvider as Provider | null;
    const secret = open(supplier.payCredentials);
    if (!provider || !secret) fail("O fornecedor não ativou o pagamento automático.");
    const amount = z.number().int().min(100, "Valor mínimo de R$ 1,00").max(10_000_000, "Valor muito alto").parse(Math.round(Number(input.amount)));

    // evita gerar varios PIX sem pagar
    const open5 = await db.query.pixCharges.findMany({
      where: and(eq(pixCharges.resellerId, reseller.id), eq(pixCharges.status, "PENDING"), gt(pixCharges.createdAt, new Date(Date.now() - 30 * 60000))),
      columns: { id: true, amount: true, pixCode: true, expiresAt: true, providerRef: true },
    });
    const same = open5.find((c) => c.amount === amount && c.pixCode && c.expiresAt && c.expiresAt.getTime() > Date.now() + 60000);
    if (same) return { id: same.id, pixCode: same.pixCode!, expiresAt: same.expiresAt!.toISOString(), provider: PROVIDER_LABEL[provider] };
    if (open5.length >= 5) fail("Você tem muitos PIX gerados sem pagar. Pague um deles ou aguarde alguns minutos.");

    // dados do pagador (2RPay exige CPF e endereco)
    const extra = payerSchema.parse(input.payer) ?? {};
    const updates: Partial<typeof resellers.$inferInsert> = {};
    for (const k of ["document", "zipCode", "address", "addressNumber", "neighborhood", "city", "state", "phone"] as const) {
      const v = extra[k];
      if (v) updates[k] = k === "state" ? v.toUpperCase() : v;
    }
    if (Object.keys(updates).length) await db.update(resellers).set(updates).where(eq(resellers.id, reseller.id));
    const r = { ...reseller, ...updates };
    const payer: Payer = {
      name: r.name,
      email: user.email,
      phone: r.phone,
      document: r.document,
      zipCode: r.zipCode,
      address: r.address,
      addressNumber: r.addressNumber,
      neighborhood: r.neighborhood,
      city: r.city,
      state: r.state,
      ip: ((ip) => (/^[\d.:a-f]+$/i.test(ip) ? ip : "127.0.0.1"))(await clientIp()),
    };
    if (provider === "TWORPAY") {
      const miss = twoRMissing(payer);
      if (miss.length) fail(`Preencha: ${miss.join(", ")}.`);
    }

    const [c] = await db.insert(pixCharges).values({ supplierId: supplier.id, resellerId: reseller.id, amount, provider }).returning({ id: pixCharges.id });
    try {
      const made = await createCharge(provider, secret, {
        chargeId: c.id,
        amount,
        payer,
        notifyUrl: notifyUrl(supplier.id, provider),
        description: `Saldo ${supplier.name} - ${r.storeName || r.name}`.slice(0, 120),
      });
      await db.update(pixCharges).set({ providerRef: made.ref, pixCode: made.pixCode, expiresAt: made.expiresAt }).where(eq(pixCharges.id, c.id));
      return { id: c.id, pixCode: made.pixCode, expiresAt: made.expiresAt.toISOString(), provider: PROVIDER_LABEL[provider] };
    } catch (e) {
      await db.update(pixCharges).set({ status: "FAILED" }).where(eq(pixCharges.id, c.id));
      fail(e instanceof GatewayError ? e.message : "Não foi possível gerar o PIX agora.");
    }
  });
}

export async function checkPixCharge(id: string) {
  return run(async () => {
    const { reseller } = await requireReseller();
    const c = await db.query.pixCharges.findFirst({ where: and(eq(pixCharges.id, id), eq(pixCharges.resellerId, reseller.id)), columns: { id: true } });
    if (!c) fail("PIX não encontrado.");
    const r = await settleCharge(c.id);
    if (r.status === "PAID") revalidatePath("/r", "layout");
    return r;
  });
}
