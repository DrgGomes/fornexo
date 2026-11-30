import { and, eq } from "drizzle-orm";
import { db, pixCharges } from "@/db";
import { settleCharge } from "@/lib/payments/confirm";

export const dynamic = "force-dynamic";

/**
 * Aviso do gateway (Mercado Pago ou 2RPay) de que um PIX mudou de status.
 * O conteudo do aviso NAO e confiavel: so usamos o id para achar a cobranca e
 * confirmamos o status consultando o gateway diretamente (settleCharge).
 */
export async function POST(req: Request, { params }: { params: Promise<{ supplierId: string }> }) {
  const { supplierId } = await params;
  const url = new URL(req.url);
  const p = url.searchParams.get("p");
  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const data = (body.data ?? {}) as Record<string, unknown>;
  const ref = String(
    p === "mp" ? (data.id ?? url.searchParams.get("data.id") ?? url.searchParams.get("id") ?? (body.resource ? String(body.resource).split("/").pop() : "") ?? "") : (body.id ?? ""),
  ).slice(0, 80);
  const provider = p === "mp" ? "MERCADOPAGO" : p === "2r" ? "TWORPAY" : null;
  if (!ref || !provider || !/^[\w-]+$/.test(ref)) return Response.json({ ok: true });
  const c = await db.query.pixCharges.findFirst({
    where: and(eq(pixCharges.supplierId, supplierId), eq(pixCharges.provider, provider), eq(pixCharges.providerRef, ref)),
    columns: { id: true },
  });
  if (c) {
    try {
      await settleCharge(c.id, { force: true });
    } catch {
      // responde erro para o gateway tentar de novo
      return Response.json({ ok: false }, { status: 500 });
    }
  }
  return Response.json({ ok: true });
}

export async function GET() {
  return Response.json({ ok: true });
}
