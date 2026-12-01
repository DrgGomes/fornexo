import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/inter";
import { AudienceSteps } from "@/components/home/audience-steps";
import { TRIAL_DAYS } from "@/lib/constants";

export const metadata: Metadata = {
  title: { absolute: "Fornexo | seu corre no automático" },
  description:
    "Dropshipping sem drama. Fornecedor tem o estoque vendendo em centenas de lojas online; revendedor tem catálogo, pedidos, devolução e pagamento num lugar só.",
  openGraph: {
    title: "Fornexo | seu corre no automático",
    description: "Dropshipping sem drama, por quem entende do assunto. Shopee, Mercado Livre, TikTok Shop e outros.",
    url: "https://fornexo.com.br",
    siteName: "Fornexo",
    locale: "pt_BR",
    type: "website",
  },
};

export const viewport: Viewport = { themeColor: "#0E0E10" };

const ACCENT = "#F41C52";
const LIME = "#C6FF3D";
const display = "font-[family-name:var(--fx-display)]";

function Arrow() {
  return (
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

function Check() {
  return (
    <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12l5 5L20 7" />
    </svg>
  );
}

const ORDERS = [
  { tag: "SH", name: "Pedido via Shopee", sub: "etiqueta pronta", done: true },
  { tag: "ML", name: "Pedido via Mercado Livre", sub: "etiqueta pronta", done: true },
  { tag: "TT", name: "Pedido via TikTok Shop", sub: "aguardando bipe", done: false },
];

type Feature = { who: string; title: string; text: string; bg: string; fg: string; border?: boolean; muted?: boolean; icon: React.ReactNode };
const ic = (d: React.ReactNode) => (
  <svg aria-hidden="true" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    {d}
  </svg>
);
const FEATURES: Feature[] = [
  { who: "FORNECEDOR", title: "Fornecedor Bipou, atualizou", text: "Leitura de código de barras que muda o status do pedido na hora pro revendedor.", bg: ACCENT, fg: "#0E0E10", icon: ic(<path d="M3 5v14M7 5v14M11 5v14M14 5v14M18 5v14M21 5v14" />) },
  { who: "FORNECEDOR & REVENDEDOR", title: "Etiquetas em 1 PDF", text: "Pedidos com a etiqueta do marketplace e todas as do dia num arquivo só.", bg: "#18181D", fg: "#F4F4F0", border: true, muted: true, icon: ic(<><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" /><path d="M14 3v6h6M8 13h8M8 17h5" /></>) },
  { who: "REVENDEDOR", title: "Calculadora de preço", text: "Configure as taxas de cada marketplace e veja o preço certo antes de anunciar.", bg: LIME, fg: "#0E0E10", border: true, icon: ic(<><rect x="5" y="2" width="14" height="20" rx="2" /><path d="M8 6h8M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15h.01M8 19h8" /></>) },
  { who: "FORNECEDOR & REVENDEDOR", title: "Carteira com PIX", text: "Carteira pré-paga via PIX, com reembolso automático nas devoluções.", bg: "#B9A6FF", fg: "#0E0E10", icon: ic(<><path d="M3 7a2 2 0 0 1 2-2h13v4" /><path d="M3 7v11a2 2 0 0 0 2 2h15V9H5a2 2 0 0 1-2-2z" /><path d="M16 14h.01" /></>) },
  { who: "FORNECEDOR", title: "Vitrine pública", text: "Uma vitrine aberta pro fornecedor atrair novos revendedores.", bg: ACCENT, fg: "#0E0E10", border: true, icon: ic(<><path d="M3 9l1.5-5h15L21 9" /><path d="M3 9h18v2a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0z" /><path d="M5 13v8h14v-8" /></>) },
  { who: "FORNECEDOR & REVENDEDOR", title: "Chat integrado", text: "Fornecedor e revendedor conversam ali mesmo, sem trocar de app.", bg: "#18181D", fg: "#F4F4F0", border: true, muted: true, icon: ic(<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" />) },
  { who: "FORNECEDOR & REVENDEDOR", title: "Financeiro automático", text: "Entradas e saídas registradas sozinhas, sem planilha paralela.", bg: "#18181D", fg: "#F4F4F0", border: true, muted: true, icon: ic(<path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />) },
  { who: "FORNECEDOR", title: "Recibo estilo térmico", text: "Comprovante de pedido no formato de cupom, pronto pra separar.", bg: ACCENT, fg: "#0E0E10", icon: ic(<><path d="M6 2h12v20l-3-2-3 2-3-2-3 2z" /><path d="M9 7h6M9 11h6M9 15h4" /></>) },
];

const FAQ = [
  { q: "Preciso ter estoque pra revender?", a: "Não. No dropshipping, você anuncia os produtos do fornecedor nas suas lojas e ele separa e envia cada pedido." },
  { q: "Funciona com quais marketplaces?", a: "Shopee, Mercado Livre, TikTok Shop e outros, com a etiqueta de envio de cada marketplace." },
  { q: "Como eu pago os pedidos?", a: "Pela carteira pré-paga, que você recarrega via PIX. Em caso de devolução, o reembolso volta pra carteira automaticamente." },
  {
    q: "Quanto custa?",
    a: `O fornecedor testa ${TRIAL_DAYS} dias grátis, sem cartão de crédito. O revendedor não paga nada para usar o portal: só paga os pedidos que fizer.`,
  },
];

export default function Home() {
  return (
    <div
      className="min-h-dvh overflow-x-hidden bg-[#0E0E10] text-[#F4F4F0] [--fx-display:'Space_Grotesk_Variable',sans-serif]"
      style={{ fontFamily: "'Inter Variable', Inter, system-ui, sans-serif" }}
    >
      {/* NAV */}
      <header className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-6 py-5">
        <Link href="/" className="flex items-center gap-2.5 text-[#F4F4F0] no-underline">
          <span className="inline-block size-7 rounded-lg" style={{ background: ACCENT }} />
          <span className={`${display} text-2xl font-bold tracking-[-0.03em]`}>fornexo</span>
        </Link>
        <nav aria-label="Principal" className="flex flex-wrap items-center gap-2">
          <a href="#como-funciona" className="hidden px-3.5 py-3 text-[15px] text-[#C9C9D1] no-underline hover:text-white sm:inline">
            Como funciona
          </a>
          <a href="#recursos" className="hidden px-3.5 py-3 text-[15px] text-[#C9C9D1] no-underline hover:text-white sm:inline">
            Recursos
          </a>
          <a href="#faq" className="hidden px-3.5 py-3 text-[15px] text-[#C9C9D1] no-underline hover:text-white md:inline">
            FAQ
          </a>
          <Link href="/entrar" className="px-3.5 py-3 text-[15px] font-semibold text-[#F4F4F0] no-underline hover:text-white">
            Entrar
          </Link>
          <Link href="/cadastro" className="fx-btn rounded-full px-5 py-3 text-[15px] font-bold text-[#0E0E10] no-underline" style={{ background: ACCENT }}>
            COMEÇAR
          </Link>
        </nav>
      </header>

      {/* HERO */}
      <section className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-14 px-6 pt-12 pb-[72px]">
        <div className="flex min-w-0 flex-[1_1_520px] flex-col gap-7">
          <span className="-rotate-2 self-start rounded-full border border-[#3A3A43] px-3.5 py-2 text-sm font-semibold text-[#C9C9D1]">
            dropshipping sem drama por quem ENTENDE do assunto!
          </span>
          <h1 className={`${display} m-0 text-[clamp(48px,8vw,104px)] leading-[0.92] font-bold tracking-[-0.045em]`}>
            seu “corre”
            <br />
            no{" "}
            <span className="inline-block -rotate-[1.5deg] rounded-2xl px-3 text-[#0E0E10]" style={{ background: ACCENT }}>
              automático.
            </span>
          </h1>
          <div className="flex flex-col gap-1.5">
            <p className="m-0 max-w-[540px] text-[clamp(18px,1.6vw,21px)] leading-[1.55] font-semibold" style={{ color: ACCENT }}>
              Se você quer FORNECER:
            </p>
            <p className="m-0 max-w-[540px] text-[clamp(18px,1.6vw,21px)] leading-[1.55] text-[#C9C9D1]">
              Aqui na Fornexo você tem SEU estoque vendendo em centenas de lojas online. A Fornexo tem um sistema completo pra você gerenciar de ponta a ponta seus pedidos.
            </p>
          </div>
          <div className="flex flex-col gap-1.5">
            <p className="m-0 max-w-[540px] text-[clamp(18px,1.6vw,21px)] leading-[1.55] font-semibold" style={{ color: LIME }}>
              Se você quer REVENDER:
            </p>
            <p className="m-0 max-w-[540px] text-[clamp(18px,1.6vw,21px)] leading-[1.55] text-[#C9C9D1]">
              Aqui na Fornexo você conecta com o seu fornecedor, tem acesso completo a CATÁLOGO, PEDIDOS, DEVOLUÇÃO, PAGAMENTOS E MUITO MAIS....
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/cadastro" className="fx-btn inline-flex items-center gap-2.5 rounded-full px-7 py-[18px] text-[17px] font-bold text-[#0E0E10] no-underline" style={{ background: ACCENT }}>
              <span>COMEÇAR AGORA</span>
              <Arrow />
            </Link>
            <a href="#como-funciona" className="fx-btn inline-flex items-center rounded-full border border-[#3A3A43] px-7 py-[18px] text-[17px] font-semibold text-[#F4F4F0] no-underline">
              Ver como funciona
            </a>
          </div>
        </div>

        {/* mock de pedidos */}
        <div className="relative min-w-0 flex-[1_1_380px] py-6">
          <div className="flex rotate-[1.5deg] flex-col gap-3.5 rounded-[28px] border border-[#2A2A31] bg-[#18181D] p-6">
            <div className="flex items-center justify-between">
              <span className={`${display} text-xl font-bold`}>Pedidos de hoje</span>
              <span className="rounded-full border border-[#3A3A43] px-2.5 py-1 text-xs font-semibold text-[#A3A3AD]">exemplo</span>
            </div>
            {ORDERS.map((o) => (
              <div key={o.tag} className="flex items-center gap-3 rounded-2xl bg-[#222229] p-3.5">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#2E2E36] text-xs font-bold">{o.tag}</span>
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="text-[15px] leading-snug font-semibold">{o.name}</span>
                  <span className="text-[13px] text-[#A3A3AD]">{o.sub}</span>
                </div>
                {o.done ? (
                  <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-bold text-[#0E0E10]" style={{ background: ACCENT }}>
                    <Check />
                    bipado
                  </span>
                ) : (
                  <span className="shrink-0 rounded-full border border-dashed border-[#5A5A64] px-3 py-1.5 text-[13px] font-semibold text-[#C9C9D1]">separando</span>
                )}
              </div>
            ))}
            <div className="flex items-center justify-between gap-3 border-t border-[#2A2A31] pt-3.5">
              <span className="inline-flex items-center gap-2 text-sm text-[#C9C9D1]">
                <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" />
                  <path d="M14 3v6h6" />
                </svg>
                Etiquetas do dia em 1 PDF
              </span>
              <span className="text-sm font-bold" style={{ color: ACCENT }}>
                baixar
              </span>
            </div>
          </div>
          <span className={`${display} absolute top-0 right-2 rotate-6 rounded-full px-4 py-2.5 text-[15px] font-bold text-[#0E0E10]`} style={{ background: LIME }}>
            bipou, atualizou
          </span>
          <span className={`${display} absolute -bottom-1 -left-2 -rotate-[5deg] rounded-full bg-[#F4F4F0] px-4 py-2.5 text-[15px] font-bold text-[#0E0E10]`}>PIX na carteira</span>
        </div>
      </section>

      {/* MARKETPLACES */}
      <section aria-label="Marketplaces" className="overflow-hidden border-y border-[#2A2A31] px-6 py-7">
        <div className={`${display} mx-auto flex max-w-[1200px] flex-wrap items-center justify-center gap-x-10 gap-y-4 text-[clamp(26px,3.4vw,44px)] font-bold tracking-[-0.03em]`}>
          <span>Shopee</span>
          <span style={{ color: ACCENT }} aria-hidden="true">
            ✦
          </span>
          <span>Mercado Livre</span>
          <span style={{ color: ACCENT }} aria-hidden="true">
            ✦
          </span>
          <span>TikTok Shop</span>
          <span style={{ color: ACCENT }} aria-hidden="true">
            ✦
          </span>
          <span className="text-[#A3A3AD]">e outros</span>
        </div>
      </section>

      <AudienceSteps />

      {/* RECURSOS */}
      <section id="recursos" className="mx-auto flex max-w-[1200px] scroll-mt-6 flex-col gap-10 px-6 py-[72px]">
        <h2 className={`${display} m-0 text-[clamp(36px,5vw,64px)] leading-none font-bold tracking-[-0.04em]`}>
          tudo num lugar só.
          <br />
          <span className="text-[#A3A3AD]">sem aba nem planilha extra.</span>
        </h2>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-4">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className={`flex flex-col gap-3.5 rounded-3xl p-7 transition duration-200 hover:-translate-y-1 ${f.border ? "border border-[#2A2A31]" : ""}`}
              style={{ background: f.bg, color: f.fg }}
            >
              <p className="m-0 text-base leading-normal font-bold" style={f.muted ? { color: "#C9C9D1" } : undefined}>
                {f.who}
              </p>
              {f.icon}
              <h3 className={`${display} m-0 text-2xl font-bold tracking-[-0.02em]`}>{f.title}</h3>
              <p className="m-0 text-base leading-normal" style={f.muted ? { color: "#C9C9D1" } : undefined}>
                {f.text}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* MANIFESTO */}
      <section className="mx-auto max-w-[1200px] px-6 py-[72px]">
        <p className={`${display} m-0 text-[clamp(40px,7vw,96px)] leading-[0.98] font-bold tracking-[-0.045em]`}>
          menos cliques.
          <br />
          <span className="text-[#A3A3AD]">menos planilha.</span>
          <br />
          <span style={{ color: ACCENT }}>mais pedido enviado.</span>
        </p>
      </section>

      {/* FAQ */}
      <section id="faq" className="mx-auto flex max-w-[1200px] scroll-mt-6 flex-wrap gap-10 px-6 py-[72px]">
        <h2 className={`${display} m-0 flex-[1_1_280px] text-[clamp(36px,5vw,64px)] leading-none font-bold tracking-[-0.04em]`}>
          dúvidas?
          <br />
          <span className="text-[#A3A3AD]">relaxa.</span>
        </h2>
        <div className="flex min-w-0 flex-[2_1_520px] flex-col">
          {FAQ.map((f, k) => (
            <details key={f.q} className={`fx-faq group border-t border-[#2A2A31] py-6 ${k === FAQ.length - 1 ? "border-b" : ""}`}>
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-xl font-semibold [&::-webkit-details-marker]:hidden">
                {f.q}
                <span aria-hidden="true" className="text-[28px] transition-transform duration-200 group-open:rotate-45" style={{ color: ACCENT }}>
                  +
                </span>
              </summary>
              <p className="mt-4 mb-0 text-base leading-relaxed text-[#C9C9D1]">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* CTA FINAL */}
      <section className="mx-auto max-w-[1200px] px-6 pt-10 pb-24">
        <div className="flex flex-wrap items-end justify-between gap-8 rounded-[40px] p-[clamp(40px,6vw,80px)] text-[#0E0E10]" style={{ background: ACCENT }}>
          <h2 className={`${display} m-0 flex-[1_1_480px] text-[clamp(40px,6vw,80px)] leading-[0.95] font-bold tracking-[-0.045em]`}>bora fazer seu negócio&nbsp;rodar de verdade?</h2>
          <div className="flex flex-col items-start gap-3">
            <Link href="/cadastro" className="fx-btn inline-flex items-center gap-2.5 rounded-full bg-[#0E0E10] px-8 py-5 text-lg font-bold text-[#F4F4F0] no-underline">
              <span>COMEÇAR AGORA</span>
              <Arrow />
            </Link>
            <span className="text-[15px] font-semibold">TUDO GRÁTIS (por tempo limitado)*</span>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-[#2A2A31]">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-6 py-8 text-sm text-[#A3A3AD]">
          <span className="flex items-center gap-2.5">
            <span className="inline-block size-[18px] rounded-md" style={{ background: ACCENT }} />
            <span className={`${display} text-lg font-bold text-[#F4F4F0]`}>fornexo</span>
          </span>
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/entrar" className="text-[#A3A3AD] hover:text-white">
              Entrar
            </Link>
            <Link href="/cadastro" className="text-[#A3A3AD] hover:text-white">
              Criar conta de fornecedor
            </Link>
          </div>
          <span>© {new Date().getFullYear()} Fornexo</span>
        </div>
      </footer>
    </div>
  );
}
