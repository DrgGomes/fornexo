"use client";

import { useState } from "react";
import { CircleCheck, ExternalLink, Zap } from "lucide-react";
import { savePaymentGateway } from "@/actions/payments";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Field, Input } from "@/components/ui/input";
import { useAction } from "@/components/ui/use-action";
import { cn } from "@/lib/utils";

type P = "MERCADOPAGO" | "TWORPAY";

const INFO: Record<P, { name: string; field: string; placeholder: string; fee: string; steps: React.ReactNode; link: string }> = {
  MERCADOPAGO: {
    name: "Mercado Pago",
    field: "Access Token de produção",
    placeholder: "APP_USR-...",
    fee: "Taxa do PIX conforme sua conta Mercado Pago",
    link: "https://www.mercadopago.com.br/developers/panel/app",
    steps: (
      <>
        <li>
          Entre em <b>mercadopago.com.br/developers</b> com a conta que vai receber e clique em <b>Suas integrações</b>.
        </li>
        <li>
          Crie uma aplicação (tipo <b>Pagamentos online</b>, sem plataforma).
        </li>
        <li>
          Abra <b>Credenciais de produção</b> e copie o <b>Access Token</b> (começa com APP_USR).
        </li>
        <li>A conta precisa ter uma chave PIX cadastrada no Mercado Pago.</li>
      </>
    ),
  },
  TWORPAY: {
    name: "2RPay",
    field: "merchant_key",
    placeholder: "sua merchant_key",
    fee: "PIX: 0,95% por pagamento (mínimo R$ 0,50)",
    link: "https://www.2rpay.com.br/cadastro",
    steps: (
      <>
        <li>
          Crie e valide sua conta em <b>2rpay.com.br</b>.
        </li>
        <li>
          No painel, abra <b>Merchants</b> e copie a sua <b>merchant_key</b>.
        </li>
        <li>Na primeira vez que pagar, o revendedor informa CPF/CNPJ e endereço (exigência da 2RPay).</li>
      </>
    ),
  },
};

export function GatewayForm({ provider, label }: { provider: P | null; label: string | null }) {
  const [sel, setSel] = useState<P | null>(provider);
  const [secret, setSecret] = useState("");
  const { exec, pending } = useAction();
  const connected = !!provider;
  const info = sel ? INFO[sel] : null;

  return (
    <Card className="mb-5">
      <CardHeader
        title={
          <span className="flex items-center gap-2">
            <Zap className="size-4 text-amber-500" /> Pagamento automático
          </span>
        }
        description="O revendedor paga um PIX gerado na sua conta e o saldo entra na hora. Os pedidos pendentes são pagos sozinhos, sem você confirmar nada."
      />
      <CardBody className="grid gap-4 pt-0">
        {connected && (
          <div className="flex items-center gap-3 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800 ring-1 ring-emerald-100">
            <CircleCheck className="size-5 shrink-0" />
            <span className="min-w-0 flex-1">
              Ativo com <b>{INFO[provider].name}</b>
              {label && <span className="block truncate text-xs text-emerald-700">{label}</span>}
            </span>
          </div>
        )}
        <div className="grid gap-2 sm:grid-cols-2">
          {(Object.keys(INFO) as P[]).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setSel(k)}
              className={cn("rounded-xl p-3 text-left ring-1 transition", sel === k ? "bg-white ring-2 ring-zinc-900" : "bg-zinc-50 ring-zinc-200 hover:ring-zinc-300")}
            >
              <p className="text-[15px] font-semibold">{INFO[k].name}</p>
              <p className="text-xs text-zinc-500">{INFO[k].fee}</p>
            </button>
          ))}
        </div>
        {info && sel && (
          <>
            <ol className="grid list-decimal gap-1 pl-5 text-[13px] text-zinc-600">{info.steps}</ol>
            <a href={info.link} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[13px] font-medium text-brand hover:underline">
              Abrir {info.name} <ExternalLink className="size-3.5" />
            </a>
            <Field label={info.field} hint={provider === sel ? "Deixe em branco para manter a chave atual." : "Fica guardada com criptografia e nunca aparece de novo."}>
              <Input type="password" value={secret} onChange={(e) => setSecret(e.target.value)} placeholder={provider === sel ? "••••••••••••" : info.placeholder} autoComplete="off" spellCheck={false} />
            </Field>
            <div className="flex flex-wrap gap-2">
              <Button loading={pending} disabled={!secret.trim() && provider !== sel} onClick={() => exec(() => savePaymentGateway({ provider: sel, secret }), { onSuccess: () => setSecret("") })}>
                {provider === sel ? "Salvar" : `Conectar ${info.name}`}
              </Button>
              {connected && (
                <Button
                  variant="secondary"
                  loading={pending}
                  onClick={() => confirm("Desligar o pagamento automático? Os revendedores voltam a enviar comprovante para você aprovar.") && exec(() => savePaymentGateway({ provider: null, secret: "" }), { onSuccess: () => setSel(null) })}
                >
                  Desligar
                </Button>
              )}
            </div>
          </>
        )}
        <p className="text-xs text-zinc-500">Com o pagamento automático ligado, a chave PIX abaixo continua como opção de comprovante manual.</p>
      </CardBody>
    </Card>
  );
}
