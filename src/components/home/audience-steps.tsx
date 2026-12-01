"use client";

import { useState } from "react";
import Link from "next/link";
import { TRIAL_DAYS } from "@/lib/constants";

const REV = [
  { n: "01", t: "Escolhe o fornecedor", d: "Entra no portal do revendedor e escolhe os produtos que deseja vender, baixe material completo." },
  { n: "02", t: "Anuncia nos marketplaces", d: "Publica na Shopee, Mercado Livre, TikTok Shop e outros, com a calculadora de preço já considerando as taxas." },
  { n: "03", t: "Vendeu? Paga com a carteira", d: "Recarrega via PIX e o pedido sai da carteira. Devolução volta com reembolso automático na sua carteira." },
  { n: "04", t: "Acompanha em tempo real", d: "O fornecedor bipa o pacote e o status muda na hora. Dúvida? Chat direto com ele." },
];
const FORN = [
  { n: "01", t: "Sobe o catálogo", d: "Cadastra os produtos uma vez e deixa seu estoque disponível pra vários revendedores." },
  { n: "02", t: "Atrai revendedores", d: "Divulga sua vitrine pública e recebe quem quer vender seus produtos." },
  { n: "03", t: "Recebe pedidos com etiqueta", d: "Pedidos chegam com a etiqueta do marketplace. Baixa as do dia num único PDF." },
  { n: "04", t: "Bipa e envia", d: "Leu o código de barras, o status atualiza pro revendedor. O financeiro registra sozinho." },
];

export function AudienceSteps() {
  const [aud, setAud] = useState<"rev" | "forn">("rev");
  const steps = aud === "rev" ? REV : FORN;
  const color = aud === "rev" ? "#C6FF3D" : "#F41C52";
  return (
    <section id="como-funciona" className="mx-auto flex max-w-[1200px] scroll-mt-6 flex-col gap-10 px-6 pt-[104px] pb-14">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <h2 className="m-0 max-w-[640px] font-[family-name:var(--fx-display)] text-[clamp(36px,5vw,64px)] leading-none font-bold tracking-[-0.04em]">
          e aí, qual é o<br />
          seu lado do corre?
        </h2>
        <div role="group" aria-label="Escolha seu perfil" className="flex gap-2 rounded-full border border-[#2A2A31] bg-[#18181D] p-1.5">
          {(
            [
              ["rev", "Sou revendedor", "#C6FF3D"],
              ["forn", "Sou fornecedor", "#F41C52"],
            ] as const
          ).map(([id, label, c]) => (
            <button
              key={id}
              type="button"
              aria-pressed={aud === id}
              onClick={() => setAud(id)}
              className="cursor-pointer rounded-full border px-6 py-3.5 text-base font-bold transition"
              style={aud === id ? { background: c, borderColor: c, color: "#0E0E10" } : { background: "transparent", borderColor: "#3A3A43", color: "#F4F4F0" }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <div key={aud} className="grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-4">
        {steps.map((s, k) => (
          <div
            key={s.n}
            className="fx-rise flex min-h-[220px] flex-col gap-4 rounded-3xl border border-[#2A2A31] bg-[#18181D] p-7"
            style={{ animationDelay: `${k * 70}ms` }}
          >
            <span className="font-[family-name:var(--fx-display)] text-[44px] leading-none font-bold" style={{ color }}>
              {s.n}
            </span>
            <h3 className="m-0 font-[family-name:var(--fx-display)] text-[22px] font-bold tracking-[-0.02em]">{s.t}</h3>
            <p className="m-0 text-base leading-[1.55] text-[#C9C9D1]">{s.d}</p>
          </div>
        ))}
      </div>
      <p className="m-0 text-[15px] text-[#A3A3AD]">
        {aud === "rev" ? (
          <>
            Já recebeu o convite do seu fornecedor?{" "}
            <Link href="/entrar" className="font-semibold text-[#F4F4F0] underline underline-offset-4">
              Entrar no portal
            </Link>
          </>
        ) : (
          <>
            Quer ver na prática?{" "}
            <Link href="/cadastro" className="font-semibold text-[#F4F4F0] underline underline-offset-4">
              Teste grátis por {TRIAL_DAYS} dias
            </Link>
          </>
        )}
      </p>
    </section>
  );
}
