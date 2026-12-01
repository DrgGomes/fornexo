"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/inter";
import "@fontsource/jetbrains-mono/600.css";
import "@fontsource/jetbrains-mono/700.css";
import "./landing.css";
import { AudienceSteps } from "@/components/home/audience-steps";
import { PackingScene } from "./packing-scene";
import { AGENTS, createSwarm } from "./swarm";
import { createPapersScene } from "./papers-scene";

const STEPS = [
  { n: "01", t: "Pedido chega pronto", d: "Com a etiqueta do marketplace e o PIX já confirmado. Nada de conferir comprovante no WhatsApp." },
  { n: "02", t: "Separação por lista", d: "A equipe vê o que separar e de qual pedido, sem papel solto na mesa." },
  { n: "03", t: "Embala com a etiqueta certa", d: "As etiquetas do dia saem num PDF só, na ordem dos pedidos." },
  { n: "04", t: "Bipou, atualizou", d: "Leu o código de barras e o revendedor já vê enviado. Sem mandar mensagem." },
];

const FAQ = [
  { q: "Preciso ter estoque pra revender?", a: "Não. O revendedor anuncia os produtos do fornecedor nas lojas dele, e o fornecedor separa e envia cada pedido." },
  { q: "Funciona com quais marketplaces?", a: "Shopee, Mercado Livre, TikTok Shop e outros, com a etiqueta de envio de cada marketplace." },
  { q: "Como o pagamento é confirmado?", a: "O fornecedor conecta o Mercado Pago ou a 2RPay e o PIX do pedido se confirma sozinho. Também dá para usar a carteira pré-paga, com reembolso automático nas devoluções." },
  { q: "Posso usar o meu domínio?", a: "Sim. A vitrine do fornecedor pode rodar no domínio dele, com a landing page própria." },
];

function Arrow() {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2.5 text-[#F4F4F0] no-underline">
      <span className="grid size-7 place-items-center rounded-lg bg-[#F41C52]">
        <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#0b0b0f" strokeWidth="3.2" strokeLinecap="round">
          <path d="M6 6h12M6 12h8M6 18h4" />
        </svg>
      </span>
      <span className="fx-display text-[22px] font-bold tracking-[-0.04em]">fornexo</span>
    </Link>
  );
}

function Check() {
  return (
    <svg className="fx-check shrink-0" aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#C6FF3D" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 12.5l5 5L20 6.5" />
    </svg>
  );
}

function Card({ title, text, children, wide }: { title: string; text: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <div data-camada="bloco" className={`relative flex min-h-[300px] flex-col overflow-hidden rounded-[28px] border border-white/10 bg-[#141419] p-6 ${wide ? "md:col-span-2" : ""}`}>
      <div className="relative flex flex-1 items-center justify-center py-4">{children}</div>
      <h3 className="fx-display m-0 text-[24px] font-bold tracking-[-0.03em]">{title}</h3>
      <p className="m-0 mt-2 max-w-[44ch] text-[15px] leading-relaxed text-[#A3A3AD]">{text}</p>
    </div>
  );
}

export function FxLanding({ trialDays }: { trialDays: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [u, setU] = useState(0);
  const [bar, setBar] = useState({ agents: 0, done: 0, total: 1, on: false });
  const swarmRef = useRef<ReturnType<typeof createSwarm> | null>(null);
  const [noGl, setNoGl] = useState(false);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mobile = window.matchMedia("(max-width: 759px)").matches;
    let scene: ReturnType<typeof createPapersScene> | null = null;
    try {
      if (canvasRef.current) scene = createPapersScene(canvasRef.current, { mobile, reduced });
    } catch {
      setNoGl(true);
    }

    const ctx = gsap.context(() => {
      // ---------- hero preso: caos -> ordem ----------
      // o CSS esconde estes textos antes do JS; daqui em diante só o yPercent manda
      gsap.set(".fx-calm .fx-mask > span, .fx-final-t .fx-mask > span", { y: 0, yPercent: 112 });
      const tl = gsap.timeline({ defaults: { ease: "none" } });
      tl.to(".fx-h-cue", { opacity: 0, duration: 0.05 }, 0)
        .to(".fx-h-toast", { opacity: 0, y: -20, duration: 0.08, stagger: 0.01 }, 0.06)
        .to(".fx-h-sub, .fx-h-cta, .fx-h-kicker", { opacity: 0, y: -24, duration: 0.08 }, 0.08)
        .to(".fx-h-title > span > span", { yPercent: -112, duration: 0.1, stagger: 0.02 }, 0.1)
        .fromTo(".fx-calm > span > span", { yPercent: 112 }, { yPercent: 0, duration: 0.08, stagger: 0.02 }, 0.27)
        .to(".fx-calm > span > span", { yPercent: -112, duration: 0.08, stagger: 0.02 }, 0.52)
        .fromTo(".fx-final-t > span > span", { yPercent: 112 }, { yPercent: 0, duration: 0.08, stagger: 0.025 }, 0.68)
        .fromTo(".fx-final-li", { opacity: 0, x: -16 }, { opacity: 1, x: 0, duration: 0.05, stagger: 0.04 }, 0.78)
        .to(".fx-final-li .fx-check path", { strokeDashoffset: 0, duration: 0.05, stagger: 0.04 }, 0.8)
        .fromTo(".fx-final-cta", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.06 }, 0.9)
        .to({}, { duration: 0.04 }, 0.96);
      ScrollTrigger.create({
        trigger: "#fx-hero",
        start: "top top",
        end: mobile ? "+=260%" : "+=320%",
        pin: true,
        scrub: 0.5,
        animation: tl,
        onUpdate: (self) => scene?.setProgress(self.progress),
      });

      // ---------- expedição presa ----------
      ScrollTrigger.create({
        trigger: "#expedicao",
        start: "top top",
        end: mobile ? "+=220%" : "+=260%",
        pin: true,
        scrub: 0.4,
        onUpdate: (self) => setU(self.progress * 6.55),
      });

      // a barra do enxame aparece depois do hero
      ScrollTrigger.create({
        trigger: "#recursos",
        start: "top 85%",
        onEnter: () => {
          setBar((b) => ({ ...b, on: true }));
          document.documentElement.classList.add("fx-swarm-on");
        },
        onLeaveBack: () => {
          setBar((b) => ({ ...b, on: false }));
          document.documentElement.classList.remove("fx-swarm-on");
        },
      });

      // seções sem enxame (movimento reduzido) já aparecem prontas
    });

    // pins criados antes do Lenis
    let lenis: Lenis | null = null;
    const tick = (t: number) => lenis?.raf(t * 1000);
    if (!reduced) {
      lenis = new Lenis({ lerp: 0.1 });
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    }
    ScrollTrigger.refresh();
    scene?.setProgress(0);
    // o 3D só renderiza com o hero na tela
    const heroEl = document.getElementById("fx-hero");
    const heroIo = new IntersectionObserver(([en]) => (en.isIntersecting ? scene?.start() : scene?.stop()));
    if (heroEl) heroIo.observe(heroEl);

    // âncoras suaves
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
      if (!a) return;
      const el = document.querySelector(a.getAttribute("href")!);
      if (!el) return;
      e.preventDefault();
      if (lenis) lenis.scrollTo(el as HTMLElement, { offset: 0 });
      else el.scrollIntoView();
    };
    document.addEventListener("click", onClick);

    const onMove = (e: PointerEvent) => scene?.point(e.clientX / window.innerWidth - 0.5, e.clientY / window.innerHeight - 0.5);
    window.addEventListener("pointermove", onMove, { passive: true });
    const onResize = () => scene?.resize();
    window.addEventListener("resize", onResize);

    // enxame
    if (!reduced) {
      document.documentElement.classList.add("fx-monta");
      swarmRef.current = createSwarm({ mobile, onChange: (s) => setBar((b) => ({ ...b, ...s })) });
    }

    return () => {
      heroIo.disconnect();
      document.removeEventListener("click", onClick);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("resize", onResize);
      swarmRef.current?.dispose();
      swarmRef.current = null;
      document.documentElement.classList.remove("fx-monta", "fx-swarm-on");
      gsap.ticker.remove(tick);
      lenis?.destroy();
      ctx.revert();
      scene?.dispose();
    };
  }, []);

  const step = u < 0.5 ? 0 : Math.min(3, 1 + Math.floor(((u % 1) / 0.6) * 3));

  return (
    <div className="fx-lp">
      <a href="#recursos" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[90] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-black">
        Pular animação
      </a>
      {/* nav */}
      <header className="fixed inset-x-0 top-0 z-50 border-b border-white/5 bg-[#0b0b0f]/55 backdrop-blur-md">
        <nav aria-label="Principal" className="mx-auto flex max-w-[1280px] items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
          <Logo />
          <div className="hidden items-center gap-1 md:flex">
            {[
              ["#expedicao", "Como funciona"],
              ["#recursos", "Recursos"],
              ["#como-funciona", "Para quem"],
              ["#faq", "Dúvidas"],
            ].map(([h, l]) => (
              <a key={h} href={h} className="px-3.5 py-2.5 text-[15px] text-[#C9C9D1] no-underline hover:text-white">
                {l}
              </a>
            ))}
          </div>
          <div className="flex items-center gap-1.5">
            <Link href="/entrar" className="hidden px-3.5 py-2.5 text-[15px] font-semibold text-[#F4F4F0] no-underline hover:text-white sm:inline">
              Entrar
            </Link>
            <Link href="/cadastro" className="fx-btn-pink rounded-full px-5 py-2.5 text-[15px] font-bold no-underline">
              Começar grátis
            </Link>
          </div>
        </nav>
      </header>

      <main>
        {/* ---------- HERO ---------- */}
        <section id="fx-hero" aria-label="Da bagunça à organização" className="fx-grain relative h-[100svh] overflow-hidden">
          <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(55%_50%_at_75%_40%,rgba(244,28,82,0.22),transparent_70%),radial-gradient(40%_40%_at_85%_85%,rgba(92,225,230,0.12),transparent_70%),radial-gradient(35%_35%_at_10%_90%,rgba(198,255,61,0.08),transparent_70%)]" />
          <div aria-hidden="true" className="fx-grid absolute inset-0" />
          <canvas ref={canvasRef} aria-hidden="true" className={`absolute inset-0 h-full w-full ${noGl ? "hidden" : ""}`} />

          {/* notificações do caos */}
          <div aria-hidden="true" className="pointer-events-none absolute top-[16%] right-[5%] hidden w-[300px] flex-col gap-3 lg:flex">
            {[
              ["Cliente Shopee", "cadê meu pedido??", "#F41C52"],
              ["Revendedor 07", "paguei o PIX, confirma?", "#C6FF3D"],
              ["Loja da Ju", "veio a cor errada 😡", "#FF8A5B"],
              ["WhatsApp", "+47 mensagens não lidas", "#25D366"],
            ].map(([who, msg, c], i) => (
              <div key={who} className="fx-h-toast">
                <div className="fx-toast-loop flex items-center gap-3 rounded-2xl border border-white/10 bg-[#16161c]/85 px-3.5 py-3 shadow-[0_10px_40px_-10px_rgba(0,0,0,0.7)] backdrop-blur" style={{ animationDelay: `${i * 0.9}s`, marginLeft: i % 2 ? 36 : 0 }}>
                  <span className="size-8 shrink-0 rounded-full" style={{ background: c }} />
                  <span className="min-w-0">
                    <span className="block text-[12px] font-bold text-[#8b8b96]">{who}</span>
                    <span className="block truncate text-[14px] font-semibold">{msg}</span>
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="relative z-10 mx-auto flex h-full max-w-[1280px] flex-col px-5 pt-[92px] pb-6 sm:px-8 md:pt-[17vh]">
            {/* 1: a pergunta */}
            <div className="max-w-[640px]">
              <p className="fx-h-kicker fx-mono m-0 mb-5 text-[13px] text-[#F41C52]">{"// para fornecedores de drop e atacado"}</p>
              <h1 className="fx-h-title fx-display m-0 text-[clamp(38px,5.4vw,86px)] leading-[0.95] font-bold tracking-[-0.045em]">
                <span className="fx-mask"><span>Sua empresa de</span></span>
                <span className="fx-mask"><span>drop ou atacado</span></span>
                <span className="fx-mask">
                  <span>
                    está uma <span className="bg-[linear-gradient(90deg,#F41C52,#FF8A5B)] bg-clip-text text-transparent">bagunça?</span>
                  </span>
                </span>
              </h1>
              <p className="fx-h-sub m-0 mt-5 max-w-[30ch] text-[clamp(17px,1.5vw,21px)] leading-snug text-[#C9C9D1]">Cheia de papéis de pedido, mensagens no WhatsApp e cliente cobrando no privado?</p>
              <div className="fx-h-cta mt-7 flex flex-wrap gap-3">
                <Link href="/cadastro" className="fx-btn-pink inline-flex min-h-[52px] items-center gap-2 rounded-full px-6 text-[16px] font-bold no-underline">
                  Organizar minha operação <Arrow />
                </Link>
                <a href="#expedicao" className="fx-btn-ghost hidden min-h-[52px] items-center rounded-full px-6 text-[16px] font-semibold no-underline sm:inline-flex">
                  Ver como funciona
                </a>
              </div>
            </div>

            {/* 2: respira */}
            <p aria-hidden="true" className="fx-calm fx-display pointer-events-none absolute top-[17vh] m-0 max-md:top-[96px]">
              <span className="fx-mask"><span className="bg-[linear-gradient(90deg,#C6FF3D,#5CE1E6)] bg-clip-text text-[clamp(64px,10vw,150px)] leading-[0.9] font-bold tracking-[-0.055em] text-transparent">Respira.</span></span>
              <span className="fx-mask"><span className="mt-3 text-[clamp(20px,2vw,28px)] font-medium tracking-[-0.02em] text-[#C9C9D1]">A Fornexo põe cada pedido no lugar.</span></span>
            </p>

            {/* 3: cada pedido no seu lugar */}
            <div className="absolute top-[17vh] max-w-[520px] max-md:top-[92px] max-md:pr-5">
              <h2 className="fx-final-t fx-display m-0 text-[clamp(38px,5vw,78px)] leading-[0.95] font-bold tracking-[-0.045em]">
                <span className="fx-mask"><span>Cada pedido</span></span>
                <span className="fx-mask"><span className="text-[#C6FF3D]">no seu lugar.</span></span>
              </h2>
              <ul className="m-0 mt-6 flex list-none flex-col gap-3 p-0 text-[clamp(15px,1.3vw,18px)]">
                {["Pedido chega com etiqueta e PIX confirmado", "Equipe separa por lista, sem papel solto", "Revendedor acompanha sozinho, sem zap"].map((t) => (
                  <li key={t} className="fx-final-li flex items-center gap-3 opacity-0">
                    <Check /> {t}
                  </li>
                ))}
              </ul>
              <Link href="/cadastro" className="fx-final-cta fx-btn-pink mt-7 inline-flex min-h-[50px] items-center gap-2 rounded-full px-6 text-[16px] font-bold no-underline opacity-0 max-md:hidden">
                Começar grátis <Arrow />
              </Link>
            </div>

            <div className="fx-h-cue fx-mono mt-auto flex items-end justify-between text-[12.5px] text-[#8b8b96]">
              <span>teste grátis por {trialDays} dias · sem cartão</span>
              <span className="hidden sm:inline">role para organizar ↓</span>
            </div>
          </div>
        </section>

        {/* ---------- EXPEDIÇÃO ---------- */}
        <section id="expedicao" aria-labelledby="exp-t" className="fx-grain relative flex h-[100svh] items-center overflow-hidden bg-[linear-gradient(180deg,#0b0b0f,#101017)]">
          <div className="relative z-10 mx-auto grid w-full max-w-[1320px] items-center gap-6 px-5 pt-16 sm:px-8 lg:grid-cols-[minmax(300px,0.36fr)_1fr]">
            <div>
              <p className="fx-mono m-0 mb-3 text-[13px] text-[#5CE1E6]">{"// expedição"}</p>
              <h2 id="exp-t" className="fx-display m-0 text-[clamp(32px,4vw,58px)] leading-[0.98] font-bold tracking-[-0.04em]">
                Do pedido ao envio, <span className="text-[#5CE1E6]">sem papel na mesa.</span>
              </h2>
              <ol className="m-0 mt-6 hidden list-none flex-col gap-1 p-0 lg:flex">
                {STEPS.map((s, i) => (
                  <li key={s.n} className="rounded-2xl border px-4 py-3 transition-all duration-300" style={{ borderColor: i === step ? "rgba(92,225,230,0.5)" : "transparent", background: i === step ? "rgba(92,225,230,0.07)" : "transparent", opacity: i === step ? 1 : 0.45 }}>
                    <div className="flex items-baseline gap-3">
                      <span className="fx-mono text-[13px] text-[#5CE1E6]">{s.n}</span>
                      <span className="text-[17px] font-bold">{s.t}</span>
                    </div>
                    <p className="m-0 mt-1 pl-[34px] text-[14.5px] leading-snug text-[#A3A3AD]">{s.d}</p>
                  </li>
                ))}
              </ol>
              <p className="m-0 mt-3 min-h-[3.2em] text-[15px] leading-snug text-[#C9C9D1] lg:hidden" aria-live="polite">
                <span className="fx-mono mr-2 text-[#5CE1E6]">{STEPS[step].n}</span>
                <b>{STEPS[step].t}.</b> {STEPS[step].d}
              </p>
            </div>
            <div className="-mx-3 sm:mx-0">
              <PackingScene u={u} />
            </div>
          </div>
        </section>

        {/* ---------- RECURSOS (montados pelo enxame) ---------- */}
        <section id="recursos" data-montagem data-reforco="2" aria-labelledby="rec-t" className="mx-auto max-w-[1280px] scroll-mt-20 px-5 pt-28 pb-12 sm:px-8">
          <p data-camada="texto" className="fx-mono m-0 mb-4 text-[13px] text-[#C6FF3D]">{"// montado ao vivo pela sua equipe"}</p>
          <h2 id="rec-t" data-camada="titulo" className="fx-display m-0 max-w-[16ch] text-[clamp(36px,5vw,72px)] leading-[0.95] font-bold tracking-[-0.045em]">
            Tudo da operação, num lugar só.
          </h2>
          <p data-camada="texto" className="m-0 mt-5 max-w-[52ch] text-[18px] leading-relaxed text-[#A3A3AD]">
            Esses cursores são a sua equipe, os seus revendedores e o próprio sistema trabalhando junto, cada um na sua parte.
          </p>
          <div data-duplica className="mt-12 grid gap-4 md:grid-cols-3">
            <Card title="PIX que se confirma sozinho" text="Conecte o Mercado Pago ou a 2RPay. O cliente pagou, o pedido muda para confirmado na hora." wide>
              <div className="w-full max-w-[380px]">
                <div className="fx-toast-loop flex items-center gap-3 rounded-2xl border border-white/10 bg-[#1c1c24] p-4">
                  <span className="grid size-10 place-items-center rounded-xl bg-[#32BCAD] text-[13px] font-black text-[#0b0b0f]">PIX</span>
                  <span className="flex-1">
                    <span className="block text-[15px] font-bold">PIX recebido · R$ 389,90</span>
                    <span className="fx-mono block text-[12px] text-[#8b8b96]">pedido #2041 · agora</span>
                  </span>
                  <span className="rounded-full bg-[#C6FF3D] px-3 py-1 text-[12px] font-bold text-[#0b0b0f]">confirmado</span>
                </div>
                <div className="fx-mono mt-3 flex gap-2 text-[12px] text-[#8b8b96]">
                  <span className="rounded-full border border-white/10 px-3 py-1">Mercado Pago</span>
                  <span className="rounded-full border border-white/10 px-3 py-1">2RPay</span>
                </div>
              </div>
            </Card>
            <Card title="Bipou, atualizou" text="Leitura do código de barras muda o status do pedido na hora para o revendedor.">
              <div className="relative h-[86px] w-[200px] overflow-hidden rounded-xl bg-[#fbfbf8] p-3">
                <div className="flex h-full gap-[3px]">
                  {Array.from({ length: 34 }).map((_, i) => (
                    <span key={i} className="h-full bg-[#15151b]" style={{ width: i % 3 === 0 ? 4 : i % 5 === 0 ? 1 : 2 }} />
                  ))}
                </div>
                <span className="fx-scanline absolute inset-x-0 top-3 h-[3px] bg-[#ff3e5f] shadow-[0_0_14px_#ff3e5f]" />
              </div>
            </Card>
            <Card title="Etiquetas do dia num PDF" text="Os pedidos chegam com a etiqueta do marketplace. Baixe todas de uma vez.">
              <div className="flex items-center gap-4">
                <div className="relative h-[92px] w-[96px]">
                  {[0, 1, 2].map((i) => (
                    <div key={i} className="absolute h-[80px] w-[64px] rounded-md border-2 border-[#0b0b0f] bg-[#fbfbf8]" style={{ left: i * 14, top: i * 5, transform: `rotate(${(i - 1) * 8}deg)` }}>
                      <div className="m-1.5 h-2 bg-[#FF8A5B]" />
                      <div className="mx-1.5 h-6 bg-[repeating-linear-gradient(90deg,#15151b_0_2px,transparent_2px_4px)]" />
                    </div>
                  ))}
                </div>
                <Arrow />
                <span className="fx-mono rounded-xl border border-[#F41C52]/50 bg-[#F41C52]/10 px-3 py-2 text-[13px] text-[#ff8aa8]">etiquetas-hoje.pdf</span>
              </div>
            </Card>
            <Card title="Sua vitrine, seu domínio" text="Catálogo público para atrair revendedores, com landing page e o domínio da sua marca.">
              <div className="w-full max-w-[290px] overflow-hidden rounded-xl border border-white/10 bg-[#1c1c24]">
                <div className="flex items-center gap-2 border-b border-white/10 px-3 py-2">
                  <span className="size-2.5 rounded-full bg-[#F41C52]" />
                  <span className="size-2.5 rounded-full bg-[#FFE066]" />
                  <span className="fx-mono ml-2 flex-1 rounded-md bg-[#0b0b0f] px-2 py-1 text-[12px] text-[#C9C9D1]">🔒 suamarca.com.br</span>
                </div>
                <div className="grid grid-cols-3 gap-2 p-3">
                  {["#F41C52", "#C6FF3D", "#5CE1E6", "#B9A6FF", "#FFE066", "#FF8A5B"].map((c) => (
                    <span key={c} className="aspect-square rounded-lg" style={{ background: c, opacity: 0.85 }} />
                  ))}
                </div>
              </div>
            </Card>
            <Card title="Carteira e devolução automática" text="Revendedor recarrega via PIX. Na devolução, o reembolso volta sozinho para a carteira.">
              <div className="w-full max-w-[290px] rounded-2xl border border-white/10 bg-[#1c1c24] p-4">
                <span className="fx-mono block text-[12px] text-[#8b8b96]">saldo da carteira</span>
                <span className="fx-display block text-[34px] font-bold tracking-[-0.03em]">R$ 1.240,00</span>
                <div className="mt-3 flex items-center justify-between rounded-xl bg-[#0b0b0f] px-3 py-2 text-[13px]">
                  <span>Devolução #1988</span>
                  <span className="font-bold text-[#C6FF3D]">+ R$ 89,90</span>
                </div>
              </div>
            </Card>
            <Card title="Fotos direto do Drive" text="Cole o link do Google Drive e as fotos aparecem no produto. A pasta inteira vira o botão de baixar tudo." wide>
              <div className="flex w-full max-w-[420px] flex-col gap-3">
                <div className="grid grid-cols-4 gap-2">
                  {["#3a3a46", "#F41C52", "#2c2c36", "#5CE1E6", "#C6FF3D", "#2c2c36", "#B9A6FF", "#3a3a46"].map((c, i) => (
                    <span key={i} className="aspect-square rounded-lg" style={{ background: c, opacity: 0.8 }} />
                  ))}
                </div>
                <span className="fx-mono w-fit rounded-full border border-white/10 px-3 py-1 text-[12px] text-[#8b8b96]">drive.google.com/drive/folders/…</span>
              </div>
            </Card>
          </div>
        </section>

        {/* ---------- PARA QUEM ---------- */}
        <section data-montagem data-reforco="1" aria-label="Para fornecedor e revendedor">
          <div data-camada="bloco">
            <AudienceSteps />
          </div>
        </section>

        {/* ---------- FAQ ---------- */}
        <section id="faq" data-montagem aria-labelledby="faq-t" className="mx-auto max-w-[920px] scroll-mt-20 px-5 py-24 sm:px-8">
          <h2 id="faq-t" data-camada="titulo" className="fx-display m-0 text-[clamp(34px,4.6vw,60px)] leading-none font-bold tracking-[-0.04em]">
            Dúvidas rápidas.
          </h2>
          <div data-duplica className="mt-10 flex flex-col gap-3">
            {FAQ.map((f) => (
              <details key={f.q} data-camada="bloco" className="group rounded-2xl border border-white/10 bg-[#141419] px-5 py-4 open:border-[#F41C52]/40">
                <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-4 text-[18px] font-bold">
                  {f.q}
                  <span aria-hidden="true" className="fx-mono text-[#F41C52] transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="m-0 pt-2 pb-1 text-[16px] leading-relaxed text-[#A3A3AD]">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* ---------- FECHO ---------- */}
        <section data-montagem aria-labelledby="cta-t" className="fx-grain relative overflow-hidden border-t border-white/5 px-5 py-28 text-center sm:px-8">
          <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(50%_60%_at_50%_100%,rgba(244,28,82,0.28),transparent_70%)]" />
          <h2 id="cta-t" data-camada="titulo" className="fx-display relative m-0 mx-auto max-w-[14ch] text-[clamp(44px,8vw,120px)] leading-[0.9] font-bold tracking-[-0.055em]">
            Seu corre no automático.
          </h2>
          <p data-camada="texto" className="relative m-0 mx-auto mt-6 max-w-[44ch] text-[18px] text-[#C9C9D1]">
            Fornecedor testa {trialDays} dias grátis, sem cartão. Revendedor não paga nada para usar o portal.
          </p>
          <div data-camada="bloco" className="relative mt-9 flex flex-wrap justify-center gap-3">
            <Link href="/cadastro" className="fx-btn-pink inline-flex min-h-[56px] items-center gap-2 rounded-full px-8 text-[17px] font-bold no-underline">
              Criar conta grátis <Arrow />
            </Link>
            <Link href="/entrar" className="fx-btn-ghost inline-flex min-h-[56px] items-center rounded-full px-8 text-[17px] font-semibold no-underline">
              Já tenho conta
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/5 px-5 pt-8 pb-24 sm:px-8">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-4 text-[14px] text-[#8b8b96]">
          <Logo />
          <span>Dropshipping e atacado sem drama.</span>
          <span>© {new Date().getFullYear()} Fornexo</span>
        </div>
      </footer>

      {/* barra do enxame */}
      <div className={`fx-bar ${bar.on && bar.agents > 0 ? "is-on" : ""}`} role="status" aria-live="off">
        <span className="flex -space-x-1.5" aria-hidden="true">
          {AGENTS.slice(0, Math.min(5, bar.agents)).map((a) => (
            <span key={a.name} className="size-[18px] rounded-full border-2 border-[#14141a]" style={{ background: a.color }} />
          ))}
        </span>
        <span>{bar.agents} na equipe</span>
        <span className="hidden items-center gap-2 sm:flex">
          {bar.done}/{bar.total} blocos
          <span className="h-1 w-16 overflow-hidden rounded-full bg-white/10">
            <span className="block h-full bg-[#3EA2FF]" style={{ width: `${(bar.done / Math.max(1, bar.total)) * 100}%` }} />
          </span>
        </span>
        <button type="button" onClick={() => swarmRef.current?.rebuild()}>
          montar de novo
        </button>
      </div>
    </div>
  );
}
