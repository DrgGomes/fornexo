import "server-only";

export type Provider = "MERCADOPAGO" | "TWORPAY";
export const PROVIDER_LABEL: Record<Provider, string> = { MERCADOPAGO: "Mercado Pago", TWORPAY: "2RPay" };

export type Payer = {
  name: string;
  email: string;
  phone: string | null;
  document: string | null;
  zipCode: string | null;
  address: string | null;
  addressNumber: string | null;
  neighborhood: string | null;
  city: string | null;
  state: string | null;
  ip: string;
};

export type CreatedCharge = { ref: string; pixCode: string; expiresAt: Date };
export type ChargeStatus = { state: "PAID" | "PENDING" | "FAILED"; amount: number | null; reference: string | null };

export class GatewayError extends Error {}

const MP = () => process.env.MP_API_BASE || "https://api.mercadopago.com";
const TWOR = () => process.env.TWORPAY_API_BASE || "https://www.2rpay.com.br/api";

async function call(url: string, init: RequestInit) {
  let res: Response;
  try {
    res = await fetch(url, { ...init, cache: "no-store", signal: AbortSignal.timeout(15000) });
  } catch {
    throw new GatewayError("Não foi possível falar com o banco agora. Tente de novo em instantes.");
  }
  const body = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  return { ok: res.ok, status: res.status, body };
}

const digits = (s: string | null | undefined) => (s ?? "").replace(/\D/g, "");

/** Data no formato que o Mercado Pago aceita (com fuso). */
function mpDate(d: Date) {
  const off = -3; // horario de Brasilia
  const local = new Date(d.getTime() + off * 3600000);
  return local.toISOString().replace("Z", "-03:00");
}

/* ---------------- Mercado Pago ---------------- */

export async function mpAccount(token: string): Promise<string> {
  const r = await call(`${MP()}/users/me`, { headers: { Authorization: `Bearer ${token}` } });
  if (!r.ok) throw new GatewayError("Access Token do Mercado Pago inválido. Copie de novo em Suas integrações > Credenciais de produção.");
  const nick = String(r.body.nickname ?? r.body.email ?? r.body.id ?? "");
  return nick ? `Mercado Pago: ${nick}` : "Mercado Pago";
}

async function mpCreate(token: string, o: { chargeId: string; amount: number; payer: Payer; notifyUrl: string | null; description: string }): Promise<CreatedCharge> {
  const expiresAt = new Date(Date.now() + 30 * 60000);
  const [first, ...rest] = o.payer.name.trim().split(/\s+/);
  const doc = digits(o.payer.document);
  const r = await call(`${MP()}/v1/payments`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", "X-Idempotency-Key": o.chargeId },
    body: JSON.stringify({
      transaction_amount: Number((o.amount / 100).toFixed(2)),
      description: o.description,
      payment_method_id: "pix",
      external_reference: o.chargeId,
      date_of_expiration: mpDate(expiresAt),
      ...(o.notifyUrl ? { notification_url: o.notifyUrl } : {}),
      payer: {
        email: o.payer.email,
        first_name: first || "Cliente",
        last_name: rest.join(" ") || undefined,
        ...(doc.length === 11 || doc.length === 14 ? { identification: { type: doc.length === 11 ? "CPF" : "CNPJ", number: doc } } : {}),
      },
    }),
  });
  const tx = ((r.body.point_of_interaction as Record<string, unknown> | undefined)?.transaction_data ?? {}) as Record<string, unknown>;
  if (!r.ok || !r.body.id || !tx.qr_code) {
    const msg = String(r.body.message ?? "");
    if (r.status === 401) throw new GatewayError("O fornecedor precisa revisar a conexão com o Mercado Pago.");
    if (/collector|pix|key/i.test(msg)) throw new GatewayError("A conta Mercado Pago do fornecedor ainda não tem chave PIX cadastrada.");
    throw new GatewayError("O Mercado Pago não gerou o PIX agora. Tente de novo em instantes.");
  }
  return { ref: String(r.body.id), pixCode: String(tx.qr_code), expiresAt };
}

async function mpStatus(token: string, ref: string): Promise<ChargeStatus> {
  const r = await call(`${MP()}/v1/payments/${encodeURIComponent(ref)}`, { headers: { Authorization: `Bearer ${token}` } });
  if (!r.ok) return { state: "PENDING", amount: null, reference: null };
  const st = String(r.body.status);
  const amount = Math.round(Number(r.body.transaction_amount) * 100);
  return {
    state: st === "approved" ? "PAID" : ["rejected", "cancelled", "refunded", "charged_back"].includes(st) ? "FAILED" : "PENDING",
    amount: Number.isFinite(amount) ? amount : null,
    reference: r.body.external_reference ? String(r.body.external_reference) : null,
  };
}

/* ---------------- 2RPay ---------------- */

export function twoRMissing(p: Payer) {
  const miss: string[] = [];
  const doc = digits(p.document);
  if (doc.length !== 11 && doc.length !== 14) miss.push("CPF ou CNPJ");
  if (digits(p.zipCode).length !== 8) miss.push("CEP");
  if (!p.address?.trim()) miss.push("Endereço");
  if (!p.addressNumber?.trim()) miss.push("Número");
  if (!p.neighborhood?.trim()) miss.push("Bairro");
  if (!p.city?.trim()) miss.push("Cidade");
  if (!/^[A-Za-z]{2}$/.test(p.state?.trim() ?? "")) miss.push("UF");
  if (digits(p.phone).length < 10) miss.push("WhatsApp");
  return miss;
}

async function twoRCreate(key: string, o: { chargeId: string; amount: number; payer: Payer; notifyUrl: string | null }): Promise<CreatedCharge> {
  const p = o.payer;
  const [first, ...rest] = p.name.trim().split(/\s+/);
  const doc = digits(p.document);
  const ph = digits(p.phone).replace(/^55(?=\d{10,11}$)/, "");
  const r = await call(`${TWOR()}/v1/transaction`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      merchant_key: key,
      payment_method: "pix",
      pix: { expiration_days: 1 },
      amount: String(o.amount),
      metadata: { charge_id: o.chargeId },
      ...(o.notifyUrl ? { postback_url: o.notifyUrl } : {}),
      customer: {
        firstName: first || "Cliente",
        lastName: rest.join(" ") || first || "Cliente",
        email: p.email,
        phoneNumber: `${ph.slice(0, 2)} ${ph.slice(2)}`,
        documentType: doc.length === 14 ? "cnpj" : "cpf",
        documentNumber: doc,
        zipCode: digits(p.zipCode),
        address: p.address,
        number_home: p.addressNumber,
        complement: "",
        neighborhood: p.neighborhood,
        city: p.city,
        state: p.state?.toUpperCase(),
        ipAddress: p.ip || "127.0.0.1",
      },
    }),
  });
  const pix = (r.body.pix ?? {}) as Record<string, unknown>;
  if (!r.ok || !r.body.id || !pix.code) {
    if (r.status === 401) throw new GatewayError("O fornecedor precisa revisar a chave da 2RPay.");
    throw new GatewayError("A 2RPay não gerou o PIX agora. Confira seus dados e tente de novo.");
  }
  const exp = pix.expiration ? new Date(String(pix.expiration)) : new Date(Date.now() + 86400000);
  return { ref: String(r.body.id), pixCode: String(pix.code), expiresAt: Number.isNaN(exp.getTime()) ? new Date(Date.now() + 86400000) : exp };
}

async function twoRStatus(ref: string): Promise<ChargeStatus> {
  const r = await call(`${TWOR()}/v1/transaction/${encodeURIComponent(ref)}`, { method: "GET" });
  if (!r.ok) return { state: "PENDING", amount: null, reference: null };
  const st = String(r.body.status);
  const meta = (r.body.metadata ?? {}) as Record<string, unknown>;
  return {
    state: st === "paid" || st === "liquidate" ? "PAID" : st === "cancel" || st === "returned" ? "FAILED" : "PENDING",
    amount: Number.isFinite(Number(r.body.amount)) ? Number(r.body.amount) : null,
    reference: meta.charge_id ? String(meta.charge_id) : null,
  };
}

/* ---------------- interface comum ---------------- */

export async function createCharge(provider: Provider, secret: string, o: { chargeId: string; amount: number; payer: Payer; notifyUrl: string | null; description: string }) {
  return provider === "MERCADOPAGO" ? mpCreate(secret, o) : twoRCreate(secret, o);
}

export async function chargeStatus(provider: Provider, secret: string, ref: string) {
  return provider === "MERCADOPAGO" ? mpStatus(secret, ref) : twoRStatus(ref);
}
