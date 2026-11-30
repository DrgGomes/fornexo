"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import QRCode from "qrcode";
import { CircleCheck, Loader2, Plus, Zap } from "lucide-react";
import { toast } from "sonner";
import { checkPixCharge, createPixCharge } from "@/actions/payments";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { Field, Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { MoneyInput } from "@/components/ui/money-input";
import { brl } from "@/lib/format";
import { cn } from "@/lib/utils";

export type PayerDefaults = {
  document: string;
  phone: string;
  zipCode: string;
  address: string;
  addressNumber: string;
  neighborhood: string;
  city: string;
  state: string;
};

type Charge = { id: string; pixCode: string; expiresAt: string; provider: string };

const onlyDigits = (s: string) => s.replace(/\D/g, "");

function missingFields(p: PayerDefaults) {
  const doc = onlyDigits(p.document);
  return (
    (doc.length !== 11 && doc.length !== 14) ||
    onlyDigits(p.phone).length < 10 ||
    onlyDigits(p.zipCode).length !== 8 ||
    !p.address.trim() ||
    !p.addressNumber.trim() ||
    !p.neighborhood.trim() ||
    !p.city.trim() ||
    !/^[A-Za-z]{2}$/.test(p.state.trim())
  );
}

export function AutoPix({ provider, needsPayer, payer: payerInit, initialAmount }: { provider: string; needsPayer: boolean; payer: PayerDefaults; initialAmount?: number }) {
  const router = useRouter();
  const [open, setOpen] = useState(!!initialAmount);
  const [step, setStep] = useState<"amount" | "payer" | "pay" | "done" | "expired">("amount");
  const [amount, setAmount] = useState(initialAmount ?? 10000);
  const [payer, setPayer] = useState(payerInit);
  const [charge, setCharge] = useState<Charge | null>(null);
  const [qr, setQr] = useState("");
  const [busy, setBusy] = useState(false);
  const [paidOrders, setPaidOrders] = useState(0);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const stop = () => {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
  };
  useEffect(() => stop, []);

  useEffect(() => {
    if (charge?.pixCode) QRCode.toDataURL(charge.pixCode, { margin: 1, width: 480 }).then(setQr).catch(() => setQr(""));
  }, [charge?.pixCode]);

  // confere o pagamento sozinho enquanto a tela de PIX estiver aberta
  useEffect(() => {
    if (step !== "pay" || !charge) return;
    const check = async () => {
      const r = await checkPixCharge(charge.id);
      if (!r.ok || !r.data) return;
      if (r.data.status === "PAID") {
        stop();
        setPaidOrders(r.data.paidOrders ?? 0);
        setStep("done");
        router.refresh();
      } else if (r.data.status === "EXPIRED" || r.data.status === "FAILED") {
        stop();
        setStep("expired");
      }
    };
    timer.current = setInterval(check, 4000);
    const onFocus = () => check();
    window.addEventListener("focus", onFocus);
    return () => {
      stop();
      window.removeEventListener("focus", onFocus);
    };
  }, [step, charge, router]);

  async function lookupCep(cep: string) {
    const d = onlyDigits(cep);
    if (d.length !== 8) return;
    try {
      const r = await fetch(`https://viacep.com.br/ws/${d}/json/`);
      const j = await r.json();
      if (!j.erro)
        setPayer((p) => ({ ...p, address: j.logradouro || p.address, neighborhood: j.bairro || p.neighborhood, city: j.localidade || p.city, state: j.uf || p.state }));
    } catch {}
  }

  async function generate() {
    setBusy(true);
    const r = await createPixCharge({ amount, payer: needsPayer ? payer : undefined });
    setBusy(false);
    if (!r.ok || !r.data) {
      toast.error(r.ok ? "Não foi possível gerar o PIX" : r.error);
      return;
    }
    setCharge(r.data);
    setStep("pay");
  }

  function next() {
    if (amount < 100) return toast.error("Valor mínimo de R$ 1,00");
    if (needsPayer && missingFields(payer)) return setStep("payer");
    generate();
  }

  const close = () => {
    stop();
    setOpen(false);
    setStep("amount");
    setCharge(null);
    setQr("");
  };

  const title = { amount: "Adicionar saldo", payer: "Seus dados para o PIX", pay: "Pague com PIX", done: "Pagamento confirmado", expired: "PIX expirado" }[step];

  return (
    <>
      <Button size="lg" onClick={() => setOpen(true)} className="w-full sm:w-auto">
        <Plus /> Adicionar saldo
      </Button>
      <Modal
        open={open}
        onClose={close}
        title={title}
        description={
          step === "amount"
            ? "Pague com PIX e o saldo entra na hora. Pedidos pendentes são pagos automaticamente."
            : step === "payer"
              ? `Exigência do ${provider} para gerar o PIX. Só pedimos uma vez.`
              : step === "pay"
                ? `Valor: ${brl(amount)}`
                : undefined
        }
        footer={
          step === "amount" ? (
            <Button className="w-full" size="lg" loading={busy} disabled={amount < 100} onClick={next}>
              <Zap /> Gerar PIX de {brl(amount)}
            </Button>
          ) : step === "payer" ? (
            <div className="flex gap-2">
              <Button variant="secondary" onClick={() => setStep("amount")}>
                Voltar
              </Button>
              <Button className="flex-1" loading={busy} disabled={missingFields(payer)} onClick={generate}>
                Gerar PIX de {brl(amount)}
              </Button>
            </div>
          ) : step === "done" ? (
            <Button className="w-full" onClick={close}>
              Fechar
            </Button>
          ) : step === "expired" ? (
            <Button className="w-full" onClick={() => setStep("amount")}>
              Gerar novo PIX
            </Button>
          ) : null
        }
      >
        {step === "amount" && (
          <div className="grid gap-4">
            <MoneyInput value={amount} onChange={setAmount} />
            <div className="grid grid-cols-4 gap-2">
              {[5000, 10000, 20000, 50000].map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setAmount(v)}
                  className={cn("h-10 rounded-xl text-sm font-semibold ring-1", amount === v ? "bg-brand text-brand-fg ring-brand" : "bg-white ring-zinc-200")}
                >
                  {brl(v).replace(",00", "")}
                </button>
              ))}
            </div>
          </div>
        )}

        {step === "payer" && (
          <div className="grid gap-3">
            <div className="grid grid-cols-2 gap-3">
              <Field label="CPF ou CNPJ">
                <Input value={payer.document} onChange={(e) => setPayer({ ...payer, document: e.target.value })} inputMode="numeric" />
              </Field>
              <Field label="WhatsApp">
                <Input value={payer.phone} onChange={(e) => setPayer({ ...payer, phone: e.target.value })} inputMode="tel" placeholder="(11) 99999-9999" />
              </Field>
            </div>
            <div className="grid grid-cols-[1fr_1.4fr] gap-3">
              <Field label="CEP">
                <Input value={payer.zipCode} onChange={(e) => setPayer({ ...payer, zipCode: e.target.value })} onBlur={(e) => lookupCep(e.target.value)} inputMode="numeric" />
              </Field>
              <Field label="Bairro">
                <Input value={payer.neighborhood} onChange={(e) => setPayer({ ...payer, neighborhood: e.target.value })} />
              </Field>
            </div>
            <div className="grid grid-cols-[1fr_90px] gap-3">
              <Field label="Endereço">
                <Input value={payer.address} onChange={(e) => setPayer({ ...payer, address: e.target.value })} />
              </Field>
              <Field label="Número">
                <Input value={payer.addressNumber} onChange={(e) => setPayer({ ...payer, addressNumber: e.target.value })} />
              </Field>
            </div>
            <div className="grid grid-cols-[1fr_70px] gap-3">
              <Field label="Cidade">
                <Input value={payer.city} onChange={(e) => setPayer({ ...payer, city: e.target.value })} />
              </Field>
              <Field label="UF">
                <Input value={payer.state} maxLength={2} onChange={(e) => setPayer({ ...payer, state: e.target.value.toUpperCase() })} />
              </Field>
            </div>
          </div>
        )}

        {step === "pay" && charge && (
          <div className="grid gap-4">
            <div className="mx-auto w-56 rounded-2xl bg-white p-3 ring-1 ring-zinc-200">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {qr ? <img src={qr} alt="QR Code PIX" className="size-full" /> : <div className="aspect-square animate-pulse rounded-xl bg-zinc-100" />}
            </div>
            <div className="rounded-xl bg-zinc-50 p-3 ring-1 ring-zinc-100">
              <div className="mb-1.5 flex items-center justify-between">
                <span className="text-xs font-semibold text-zinc-500">PIX copia e cola</span>
                <CopyButton text={charge.pixCode} toastMsg="Código PIX copiado" />
              </div>
              <p className="line-clamp-3 font-mono text-[11px] break-all text-zinc-600">{charge.pixCode}</p>
            </div>
            <div className="flex items-center justify-center gap-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-900 ring-1 ring-amber-100">
              <Loader2 className="size-4 animate-spin" /> Aguardando o pagamento. Esta tela atualiza sozinha.
            </div>
            <p className="text-center text-xs text-zinc-500">Pagamento processado por {charge.provider}. Não precisa enviar comprovante.</p>
          </div>
        )}

        {step === "done" && (
          <div className="flex flex-col items-center gap-3 py-4 text-center">
            <span className="flex size-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <CircleCheck className="size-8" />
            </span>
            <p className="text-lg font-semibold">{brl(amount)} adicionados ao seu saldo</p>
            <p className="text-sm text-zinc-500">{paidOrders ? `${paidOrders} pedido(s) pendente(s) foram pagos e já seguem para separação.` : "Seu saldo já pode ser usado nos pedidos."}</p>
          </div>
        )}

        {step === "expired" && <p className="py-4 text-sm text-zinc-600">Esse PIX expirou ou foi cancelado antes do pagamento. Gere um novo para continuar.</p>}
      </Modal>
    </>
  );
}
