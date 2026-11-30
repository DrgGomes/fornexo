import "server-only";
import { and, eq } from "drizzle-orm";
import { db, deposits, pixCharges, suppliers } from "@/db";
import { brl } from "@/lib/format";
import { notify } from "@/lib/notify";
import { open } from "@/lib/secret-box";
import { applyWallet, payPendingOrders } from "@/lib/wallet";
import { chargeStatus, PROVIDER_LABEL, type Provider } from "./providers";

export type ChargeResult = { status: "PENDING" | "PAID" | "EXPIRED" | "FAILED"; paidOrders?: number };

/**
 * Consulta o gateway e, se o PIX foi pago, credita a carteira e paga os pedidos pendentes.
 * Nunca confia no aviso recebido: sempre confere valor e referencia direto no gateway.
 * Idempotente: a troca PENDING -> PAID e condicional, entao so credita uma vez.
 */
export async function settleCharge(chargeId: string, opts?: { force?: boolean }): Promise<ChargeResult> {
  const c = await db.query.pixCharges.findFirst({ where: eq(pixCharges.id, chargeId) });
  if (!c) return { status: "FAILED" };
  if (c.status !== "PENDING") return { status: c.status, paidOrders: c.paidOrders };
  if (!c.providerRef) return { status: "PENDING" };
  // evita consultar o gateway a cada poucos milissegundos
  if (!opts?.force && c.checkedAt && Date.now() - c.checkedAt.getTime() < 3000) return { status: "PENDING" };
  await db.update(pixCharges).set({ checkedAt: new Date() }).where(eq(pixCharges.id, c.id));

  const s = await db.query.suppliers.findFirst({ where: eq(suppliers.id, c.supplierId), columns: { id: true, payProvider: true, payCredentials: true } });
  const secret = open(s?.payCredentials);
  const provider = c.provider as Provider;
  // 2RPay consulta sem chave; Mercado Pago precisa do token do fornecedor
  if (provider === "MERCADOPAGO" && !secret) return { status: "PENDING" };
  const st = await chargeStatus(provider, secret ?? "", c.providerRef).catch(() => null);
  if (!st) return { status: "PENDING" };

  if (st.state === "PAID") {
    if (st.amount !== null && st.amount < c.amount) return { status: "PENDING" };
    if (st.reference && st.reference !== c.id) return { status: "PENDING" };
    return db.transaction(async (tx) => {
      const [won] = await tx
        .update(pixCharges)
        .set({ status: "PAID", paidAt: new Date() })
        .where(and(eq(pixCharges.id, c.id), eq(pixCharges.status, "PENDING")))
        .returning();
      if (!won) return { status: "PAID" as const, paidOrders: 0 };
      const label = PROVIDER_LABEL[provider] ?? provider;
      const [dep] = await tx
        .insert(deposits)
        .values({
          supplierId: c.supplierId,
          resellerId: c.resellerId,
          amount: c.amount,
          status: "APPROVED",
          note: `PIX automático (${label})`,
          reviewedBy: `Automático (${label})`,
          reviewedAt: new Date(),
        })
        .returning({ id: deposits.id });
      await tx.update(pixCharges).set({ depositId: dep.id }).where(eq(pixCharges.id, c.id));
      await applyWallet(tx, {
        supplierId: c.supplierId,
        resellerId: c.resellerId,
        type: "DEPOSIT",
        amount: c.amount,
        description: `PIX confirmado automaticamente (${label})`,
        depositId: dep.id,
        createdBy: "Automático",
      });
      const paid = await payPendingOrders(tx, c.supplierId, c.resellerId);
      if (paid) await tx.update(pixCharges).set({ paidOrders: paid }).where(eq(pixCharges.id, c.id));
      await notify(
        {
          supplierId: c.supplierId,
          resellerId: c.resellerId,
          toSupplier: false,
          title: `PIX de ${brl(c.amount)} confirmado`,
          body: paid ? `${paid} pedido(s) foram pagos automaticamente` : "Saldo disponível para novos pedidos",
          href: "/r/carteira",
        },
        tx,
      );
      await notify({ supplierId: c.supplierId, toSupplier: true, title: `PIX de ${brl(c.amount)} recebido`, body: `Confirmado automaticamente via ${label}`, href: "/f/financeiro?tab=depositos" }, tx);
      return { status: "PAID" as const, paidOrders: paid };
    });
  }

  if (st.state === "FAILED" || (c.expiresAt && c.expiresAt.getTime() < Date.now() - 10 * 60000)) {
    const status = st.state === "FAILED" ? "FAILED" : "EXPIRED";
    await db.update(pixCharges).set({ status }).where(and(eq(pixCharges.id, c.id), eq(pixCharges.status, "PENDING")));
    return { status };
  }
  return { status: "PENDING" };
}
