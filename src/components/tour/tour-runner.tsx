"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import { ArrowLeft, ArrowRight, Compass, X } from "lucide-react";
import { markTourSeen } from "@/actions/tours";
import { tourFor, TOURS, type Tour, type TourStep } from "@/lib/tours";
import { cn } from "@/lib/utils";

type Rect = { top: number; left: number; width: number; height: number };
const PAD = 8;
const START_EVENT = "fx:tour:start";

function resolve(step: TourStep): HTMLElement | null {
  for (const raw of step.target ?? []) {
    const sel = raw.startsWith("@") ? `[data-tour="${raw.slice(1)}"]` : raw;
    let list: HTMLElement[] = [];
    try {
      list = Array.from(document.querySelectorAll<HTMLElement>(sel));
    } catch {
      continue;
    }
    const el = list.find((e) => {
      const r = e.getBoundingClientRect();
      const st = getComputedStyle(e);
      return r.width > 0 && r.height > 0 && st.visibility !== "hidden" && st.display !== "none";
    });
    if (el) return el;
  }
  return null;
}

/** Botao "Tour" do topo: abre o tour da tela atual. */
export function TourButton({ role }: { role: "SUPPLIER" | "RESELLER" }) {
  const pathname = usePathname();
  const tour = tourFor(role, pathname);
  if (!tour) return null;
  return (
    <button
      type="button"
      data-tour="tour-btn"
      onClick={() => window.dispatchEvent(new CustomEvent(START_EVENT, { detail: tour.id }))}
      className="inline-flex h-9 items-center gap-1.5 rounded-xl px-2.5 text-[13px] font-medium text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-900"
      title={`Ver o tour: ${tour.label}`}
    >
      <Compass className="size-[18px]" />
      <span className="hidden sm:inline">Tour</span>
    </button>
  );
}

export function TourRunner({ role, seen: seenInit }: { role: "SUPPLIER" | "RESELLER"; seen: string[] }) {
  const pathname = usePathname();
  const [seen, setSeen] = useState(() => new Set(seenInit));
  const [tour, setTour] = useState<Tour | null>(null);
  const [steps, setSteps] = useState<TourStep[]>([]);
  const [i, setI] = useState(0);
  const [rect, setRect] = useState<Rect | null>(null);
  const [vp, setVp] = useState({ w: 0, h: 0 });
  const cardRef = useRef<HTMLDivElement>(null);
  const [cardH, setCardH] = useState(180);
  const elRef = useRef<HTMLElement | null>(null);

  const start = useCallback((t: Tour) => {
    // passos opcionais sem alvo visivel sao pulados
    const usable = t.steps.filter((s) => !s.optional || resolve(s));
    if (!usable.length) return;
    setSteps(usable);
    setI(0);
    setTour(t);
  }, []);

  const finish = useCallback(() => {
    if (tour) {
      markTourSeen(tour.id).catch(() => {});
      setSeen((s) => new Set(s).add(tour.id));
    }
    setTour(null);
    setRect(null);
  }, [tour]);

  // inicio automatico: boas-vindas primeiro; depois cada tela na primeira visita
  useEffect(() => {
    if (tour) return;
    const welcome = TOURS.find((t) => t.role === role && t.welcome);
    const here = tourFor(role, pathname);
    if (!here || seen.has(here.id)) return;
    if (!here.welcome && welcome && !seen.has(welcome.id)) return;
    const timer = setTimeout(() => start(here), 900);
    return () => clearTimeout(timer);
  }, [pathname, role, seen, tour, start]);

  // fecha se mudar de tela
  useEffect(() => {
    setTour(null);
    setRect(null);
  }, [pathname]);

  // botao Tour
  useEffect(() => {
    const on = (e: Event) => {
      const t = TOURS.find((x) => x.id === (e as CustomEvent<string>).detail);
      if (t) start(t);
    };
    window.addEventListener(START_EVENT, on);
    return () => window.removeEventListener(START_EVENT, on);
  }, [start]);

  const measure = useCallback(() => {
    setVp({ w: window.innerWidth, h: window.innerHeight });
    const el = elRef.current;
    if (!el) return setRect(null);
    const r = el.getBoundingClientRect();
    setRect({ top: r.top - PAD, left: r.left - PAD, width: r.width + PAD * 2, height: r.height + PAD * 2 });
  }, []);

  // posiciona no alvo do passo atual
  useLayoutEffect(() => {
    if (!tour) return;
    const step = steps[i];
    const el = step ? resolve(step) : null;
    elRef.current = el;
    if (el) {
      const r = el.getBoundingClientRect();
      const fixedParent = (() => {
        for (let n: HTMLElement | null = el; n; n = n.parentElement) if (getComputedStyle(n).position === "fixed" || getComputedStyle(n).position === "sticky") return true;
        return false;
      })();
      if (!fixedParent && (r.top < 80 || r.bottom > window.innerHeight - 120)) el.scrollIntoView({ block: r.height > window.innerHeight * 0.6 ? "start" : "center", behavior: "instant" as ScrollBehavior });
    }
    measure();
  }, [tour, steps, i, measure]);

  useEffect(() => {
    if (!tour) return;
    const on = () => measure();
    window.addEventListener("resize", on);
    window.addEventListener("scroll", on, true);
    const t = setInterval(on, 400);
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") finish();
      if (e.key === "ArrowRight") setI((n) => Math.min(n + 1, steps.length - 1));
      if (e.key === "ArrowLeft") setI((n) => Math.max(n - 1, 0));
    };
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("resize", on);
      window.removeEventListener("scroll", on, true);
      window.removeEventListener("keydown", key);
      clearInterval(t);
    };
  }, [tour, steps.length, measure, finish]);

  useLayoutEffect(() => {
    if (cardRef.current) setCardH(cardRef.current.offsetHeight);
  });

  if (!tour || !steps[i] || typeof document === "undefined") return null;
  const step = steps[i];
  const last = i === steps.length - 1;
  const W = Math.min(360, vp.w - 24);

  // posicao do balao: abaixo do alvo se couber, senao acima, senao centralizado
  let style: React.CSSProperties;
  if (rect) {
    const below = rect.top + rect.height + 12;
    const above = rect.top - 12 - cardH;
    const top = below + cardH < vp.h - 8 ? below : above > 8 ? above : Math.max(8, Math.min(vp.h - cardH - 8, rect.top + rect.height / 2 - cardH / 2));
    const left = Math.max(12, Math.min(vp.w - W - 12, rect.left + rect.width / 2 - W / 2));
    style = { top, left, width: W };
  } else {
    style = { top: Math.max(12, vp.h / 2 - cardH / 2), left: Math.max(12, vp.w / 2 - W / 2), width: W };
  }

  return createPortal(
    <div className="fixed inset-0 z-[100]" role="dialog" aria-modal="true" aria-label={`Tour: ${tour.label}`}>
      {/* fundo: bloqueia cliques fora do tour */}
      <div className="absolute inset-0" onClick={(e) => e.stopPropagation()} />
      {rect ? (
        <div
          className="pointer-events-none absolute rounded-2xl ring-2 ring-white/90 transition-all duration-300 ease-out"
          style={{ top: rect.top, left: rect.left, width: rect.width, height: rect.height, boxShadow: "0 0 0 9999px rgba(9,9,11,0.62)" }}
        />
      ) : (
        <div className="absolute inset-0 bg-zinc-950/60" />
      )}
      <div
        ref={cardRef}
        className="animate-in absolute rounded-2xl bg-white p-4 shadow-2xl ring-1 ring-black/5 transition-[top,left] duration-300 ease-out sm:p-5"
        style={style}
      >
        <div className="mb-1 flex items-start justify-between gap-3">
          <p className="text-[11px] font-semibold tracking-wider text-brand uppercase">
            {tour.label} · {i + 1} de {steps.length}
          </p>
          <button onClick={finish} className="-mt-1 -mr-1 rounded-lg p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700" aria-label="Fechar tour">
            <X className="size-4" />
          </button>
        </div>
        <p className="text-[16px] font-semibold tracking-tight">{step.title}</p>
        <p className="mt-1.5 text-[14px] leading-relaxed text-zinc-600">{step.body}</p>
        <div className="mt-4 flex items-center gap-2">
          <div className="flex flex-1 gap-1">
            {steps.map((_, k) => (
              <span key={k} className={cn("h-1.5 rounded-full transition-all", k === i ? "w-5 bg-brand" : "w-1.5 bg-zinc-200")} />
            ))}
          </div>
          {i === 0 ? (
            <button onClick={finish} className="h-9 rounded-xl px-3 text-[13px] font-medium text-zinc-500 hover:bg-zinc-100">
              Pular
            </button>
          ) : (
            <button onClick={() => setI(i - 1)} className="flex size-9 items-center justify-center rounded-xl text-zinc-600 ring-1 ring-zinc-200 hover:bg-zinc-50" aria-label="Voltar">
              <ArrowLeft className="size-4" />
            </button>
          )}
          <button
            onClick={() => (last ? finish() : setI(i + 1))}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-zinc-900 px-3.5 text-[13px] font-semibold text-white hover:bg-zinc-800"
          >
            {last ? "Concluir" : "Próximo"} {!last && <ArrowRight className="size-4" />}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
