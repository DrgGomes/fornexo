"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { usePathname, useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Compass, Pointer, Sparkles, Star, Trophy, X } from "lucide-react";
import { markTourSeen } from "@/actions/tours";
import { tourFor, tourStats, TOURS, XP_COMPLETE_BONUS, XP_PER_STEP, type Tour, type TourStep } from "@/lib/tours";
import { cn } from "@/lib/utils";

type Rect = { top: number; left: number; width: number; height: number };
const PAD = 8;
const START_EVENT = "fx:tour:start";
const CPS = 55; // velocidade da "fala" (caracteres por segundo)

/* ---------- estado compartilhado: tours vistos (botao + runner) ---------- */
let seenStore = new Set<string>();
let seenInit = false;
const listeners = new Set<() => void>();
const seenApi = {
  init(list: string[]) {
    if (seenInit) return;
    seenInit = true;
    seenStore = new Set(list);
  },
  add(key: string) {
    seenStore = new Set(seenStore).add(key);
    listeners.forEach((l) => l());
  },
  subscribe(l: () => void) {
    listeners.add(l);
    return () => listeners.delete(l);
  },
  get: () => seenStore,
};
function useSeen(initial: string[]) {
  seenApi.init(initial);
  return useSyncExternalStore(seenApi.subscribe, seenApi.get, () => new Set(initial));
}
const isSeen = (s: Set<string>, id: string) => s.has(id) || s.has(`${id}:skip`);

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

function Korvo({ pose, className, style }: { pose: "happy" | "think"; className?: string; style?: React.CSSProperties }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={pose === "happy" ? "/mascot/korvo-happy.webp" : "/mascot/korvo-think.webp"}
      alt="Korvo"
      draggable={false}
      className={cn("pointer-events-none select-none drop-shadow-[0_10px_18px_rgba(0,0,0,0.35)]", className)}
      style={style}
    />
  );
}

/** Botao "Tour" do topo: abre o tour da tela atual e mostra as conquistas. */
export function TourButton({ role, seen: initial }: { role: "SUPPLIER" | "RESELLER"; seen: string[] }) {
  const pathname = usePathname();
  const seen = useSeen(initial);
  const tour = tourFor(role, pathname);
  const st = tourStats(role, seen);
  const fresh = tour && !isSeen(seen, tour.id);
  return (
    <button
      type="button"
      data-tour="tour-btn"
      onClick={() => tour && window.dispatchEvent(new CustomEvent(START_EVENT, { detail: tour.id }))}
      disabled={!tour}
      className={cn(
        "relative inline-flex h-9 items-center gap-1.5 rounded-xl px-2 text-[13px] font-medium transition sm:px-2.5",
        tour ? "text-zinc-700 hover:bg-zinc-100" : "text-zinc-400",
      )}
      title={tour ? `Tour com o Korvo: ${tour.label}` : "Sem tour nesta tela"}
    >
      <span className="relative flex size-7 items-center justify-center overflow-hidden rounded-full bg-zinc-900 ring-2 ring-brand/40">
        <Korvo pose="happy" className="mt-2 size-8 max-w-none object-contain object-top drop-shadow-none" />
      </span>
      <span className="hidden sm:inline">Tour</span>
      <span className="rounded-full bg-zinc-100 px-1.5 text-[11px] font-semibold text-zinc-600 tabular-nums" title="Conquistas">
        {st.done}/{st.total}
      </span>
      {fresh && <span className="tour-ring absolute top-1 left-1 size-2.5 rounded-full bg-brand" />}
    </button>
  );
}

export function TourRunner({ role, seen: initial }: { role: "SUPPLIER" | "RESELLER"; seen: string[] }) {
  const pathname = usePathname();
  const router = useRouter();
  const seen = useSeen(initial);
  const [tour, setTour] = useState<Tour | null>(null);
  const [steps, setSteps] = useState<TourStep[]>([]);
  const [i, setI] = useState(0);
  const [done, setDone] = useState(false);
  const [rect, setRect] = useState<Rect | null>(null);
  const [vp, setVp] = useState({ w: 0, h: 0 });
  const [typed, setTyped] = useState(0);
  const [xp, setXp] = useState(0);
  const [xpPop, setXpPop] = useState(0);
  const [confirmSkip, setConfirmSkip] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const [cardH, setCardH] = useState(220);
  const elRef = useRef<HTMLElement | null>(null);

  const start = useCallback((t: Tour) => {
    const usable = t.steps.filter((s) => !s.optional || resolve(s));
    if (!usable.length) return;
    setSteps(usable);
    setI(0);
    setXp(0);
    setDone(false);
    setConfirmSkip(false);
    setTour(t);
  }, []);

  const close = useCallback(() => {
    setTour(null);
    setRect(null);
    setDone(false);
  }, []);

  const skip = useCallback(() => {
    if (tour) {
      markTourSeen(tour.id, false).catch(() => {});
      seenApi.add(`${tour.id}:skip`);
    }
    close();
  }, [tour, close]);

  const complete = useCallback(() => {
    if (!tour) return;
    markTourSeen(tour.id, true).catch(() => {});
    seenApi.add(tour.id);
    setXp(tour.steps.length * XP_PER_STEP + XP_COMPLETE_BONUS);
    setRect(null);
    setDone(true);
  }, [tour]);

  // inicio automatico: boas-vindas primeiro; depois cada tela na primeira visita
  useEffect(() => {
    if (tour) return;
    const welcome = TOURS.find((t) => t.role === role && t.welcome);
    const here = tourFor(role, pathname);
    if (!here || isSeen(seen, here.id)) return;
    if (!here.welcome && welcome && !isSeen(seen, welcome.id)) return;
    const timer = setTimeout(() => start(here), 900);
    return () => clearTimeout(timer);
  }, [pathname, role, seen, tour, start]);

  useEffect(() => {
    setTour(null);
    setRect(null);
  }, [pathname]);

  useEffect(() => {
    const on = (e: Event) => {
      const t = TOURS.find((x) => x.id === (e as CustomEvent<string>).detail);
      if (t) start(t);
    };
    window.addEventListener(START_EVENT, on);
    return () => window.removeEventListener(START_EVENT, on);
  }, [start]);

  // "fala" do Korvo: o texto aparece aos poucos
  const body = tour && !done ? (steps[i]?.body ?? "") : "";
  useEffect(() => {
    setTyped(0);
    setConfirmSkip(false);
    if (!body) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setTyped(body.length);
    const t0 = performance.now();
    const id = setInterval(() => {
      const n = Math.min(body.length, Math.floor(((performance.now() - t0) / 1000) * CPS));
      // nunca volta atras (o usuario pode ter tocado em "Mostrar tudo")
      setTyped((prev) => Math.max(prev, n));
      if (n >= body.length) clearInterval(id);
    }, 30);
    return () => clearInterval(id);
  }, [body, i]);
  const talking = typed < body.length;

  const measure = useCallback(() => {
    setVp({ w: window.innerWidth, h: window.innerHeight });
    const el = elRef.current;
    if (!el) return setRect(null);
    const r = el.getBoundingClientRect();
    setRect({ top: r.top - PAD, left: r.left - PAD, width: r.width + PAD * 2, height: r.height + PAD * 2 });
  }, []);

  useLayoutEffect(() => {
    if (!tour) return;
    if (done) {
      elRef.current = null;
      return measure();
    }
    const el = steps[i] ? resolve(steps[i]) : null;
    elRef.current = el;
    if (el) {
      const r = el.getBoundingClientRect();
      let fixed = false;
      for (let n: HTMLElement | null = el; n; n = n.parentElement) {
        const pos = getComputedStyle(n).position;
        if (pos === "fixed" || pos === "sticky") fixed = true;
      }
      if (!fixed && (r.top < 90 || r.bottom > window.innerHeight - 260))
        el.scrollIntoView({ block: r.height > window.innerHeight * 0.5 ? "start" : "center", behavior: "instant" as ScrollBehavior });
    }
    measure();
  }, [tour, steps, i, done, measure]);

  const next = useCallback(() => {
    if (talking) return setTyped(body.length);
    if (i === steps.length - 1) return complete();
    setXp((x) => x + XP_PER_STEP);
    setXpPop((n) => n + 1);
    setI(i + 1);
  }, [talking, body.length, i, steps.length, complete]);

  useEffect(() => {
    if (!tour) return;
    const on = () => measure();
    window.addEventListener("resize", on);
    window.addEventListener("scroll", on, true);
    const t = setInterval(on, 400);
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") (done ? close() : skip());
      if (!done && (e.key === "ArrowRight" || e.key === "Enter")) next();
      if (!done && e.key === "ArrowLeft") setI((n) => Math.max(n - 1, 0));
    };
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("resize", on);
      window.removeEventListener("scroll", on, true);
      window.removeEventListener("keydown", key);
      clearInterval(t);
    };
  }, [tour, done, measure, next, skip, close]);

  useLayoutEffect(() => {
    if (cardRef.current) setCardH(cardRef.current.offsetHeight);
  });

  const confetti = useMemo(
    () =>
      Array.from({ length: 36 }, (_, k) => ({
        left: Math.random() * 100,
        delay: Math.random() * 0.4,
        dx: `${(Math.random() - 0.5) * 220}px`,
        rot: `${Math.random() * 720 - 360}deg`,
        color: ["var(--brand)", "#22d3ee", "#facc15", "#f472b6", "#34d399", "#a78bfa"][k % 6],
        w: 6 + Math.random() * 6,
      })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [done],
  );

  if (!tour || typeof document === "undefined") return null;
  const step = steps[i];
  const stats = tourStats(role, seen);
  const mobile = vp.w < 640;
  const W = Math.min(done ? 400 : 470, vp.w - 24);
  const panelW = mobile ? 100 : 142;
  const korvoH = Math.round(panelW * 0.88);

  /* ---------- tela de conquista ---------- */
  if (done) {
    const nextTours = stats.next.filter((t) => t.id !== tour.id).slice(0, 3);
    return createPortal(
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-3" role="dialog" aria-modal="true" aria-label="Conquista desbloqueada">
        <div className="absolute inset-0 bg-zinc-950/70 backdrop-blur-[2px]" onClick={close} />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[60vh] overflow-hidden">
          {confetti.map((c, k) => (
            <span
              key={k}
              className="confetti-piece absolute top-0 rounded-sm"
              style={{ left: `${c.left}%`, width: c.w, height: c.w * 1.6, background: c.color, animationDelay: `${c.delay}s`, ["--dx" as string]: c.dx, ["--rot" as string]: c.rot }}
            />
          ))}
        </div>
        <div className="animate-in relative w-full max-w-[400px] rounded-3xl bg-white px-5 pt-20 pb-5 text-center shadow-2xl">
          <Korvo pose="happy" className="korvo-celebrate absolute -top-24 left-1/2 h-44 -translate-x-1/2" />
          <p className="text-[11px] font-bold tracking-[0.18em] text-brand uppercase">Conquista desbloqueada</p>
          <div className="badge-in mx-auto mt-3 flex size-20 items-center justify-center rounded-full bg-gradient-to-br from-amber-300 via-amber-400 to-orange-500 shadow-lg ring-4 ring-amber-100">
            <Trophy className="size-9 text-white drop-shadow" />
          </div>
          <p className="mt-3 text-xl font-semibold tracking-tight">{tour.badge}</p>
          <p className="mt-1 text-sm text-zinc-500">{tour.welcome ? "Você concluiu seu primeiro voo pelo sistema." : `Você concluiu o tour de ${tour.label.toLowerCase()}.`}</p>
          <div className="mt-4 flex items-center justify-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-sm font-semibold text-amber-700 ring-1 ring-amber-200">
              <Star className="size-4 fill-amber-400 text-amber-400" /> +{xp} XP
            </span>
            <span className="rounded-full bg-zinc-100 px-3 py-1 text-sm font-semibold text-zinc-700">{stats.xp} XP no total</span>
          </div>
          <div className="mt-4 text-left">
            <div className="mb-1 flex justify-between text-xs font-medium text-zinc-500">
              <span>Conquistas</span>
              <span className="tabular-nums">
                {stats.done} de {stats.total}
              </span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-zinc-100">
              <div className="h-full rounded-full bg-gradient-to-r from-brand to-cyan-400 transition-all duration-700" style={{ width: `${(stats.done / stats.total) * 100}%` }} />
            </div>
          </div>
          {nextTours.length > 0 && (
            <div className="mt-4 text-left">
              <p className="mb-2 text-xs font-semibold text-zinc-500">Próximas conquistas</p>
              <div className="grid gap-1.5">
                {nextTours.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => {
                      close();
                      router.push(t.href!);
                    }}
                    className="flex items-center gap-3 rounded-xl bg-zinc-50 px-3 py-2.5 text-left text-sm ring-1 ring-zinc-100 transition hover:bg-zinc-100"
                  >
                    <span className="flex size-8 items-center justify-center rounded-lg bg-white text-zinc-400 ring-1 ring-zinc-200">
                      <Trophy className="size-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">{t.badge}</span>
                      <span className="block text-xs text-zinc-500">Tour de {t.label.toLowerCase()}</span>
                    </span>
                    <ArrowRight className="size-4 text-zinc-400" />
                  </button>
                ))}
              </div>
            </div>
          )}
          <button onClick={close} className="mt-5 h-11 w-full rounded-xl bg-zinc-900 text-sm font-semibold text-white hover:bg-zinc-800">
            Continuar
          </button>
        </div>
      </div>,
      document.body,
    );
  }

  if (!step) return null;
  const pose = step.pose ?? (step.target ? "happy" : "think");

  /* ---------- posicao do balao ---------- */
  let top = 0;
  let left = 0;
  let side: "below" | "above" | "right" | "left" | "center" = "center";
  if (rect) {
    const below = rect.top + rect.height + 40;
    const above = rect.top - 40 - cardH;
    const midTop = Math.max(8, Math.min(vp.h - cardH - 8, rect.top + Math.min(rect.height, vp.h) / 2 - cardH / 2));
    if (below + cardH < vp.h - 8) {
      top = below;
      side = "below";
      left = Math.max(12, Math.min(vp.w - W - 12, rect.left + rect.width / 2 - W / 2));
    } else if (above > 8) {
      top = above;
      side = "above";
      left = Math.max(12, Math.min(vp.w - W - 12, rect.left + rect.width / 2 - W / 2));
    } else if (rect.left + rect.width + 40 + W < vp.w - 8) {
      side = "right";
      top = midTop;
      left = rect.left + rect.width + 40;
    } else if (rect.left - 40 - W > 8) {
      side = "left";
      top = midTop;
      left = rect.left - 40 - W;
    } else {
      top = Math.max(8, vp.h - cardH - 12);
      left = Math.max(12, Math.min(vp.w - W - 12, rect.left + rect.width / 2 - W / 2));
    }
  } else {
    top = Math.max(8, vp.h / 2 - cardH / 2);
    left = Math.max(12, vp.w / 2 - W / 2);
  }
  const targetX = rect ? rect.left + rect.width / 2 : left + W / 2;
  // seta que aponta para o alvo, presa na borda do balao
  const arrowX = Math.max(24, Math.min(W - 24, targetX - left));
  const targetY = rect ? Math.max(rect.top + 20, Math.min(rect.top + rect.height - 20, top + cardH / 2)) : 0;
  const arrowY = Math.max(24, Math.min(cardH - 24, targetY - top));
  const pct = Math.round(((i + (talking ? 0 : 1)) / steps.length) * 100);
  const last = i === steps.length - 1;

  return createPortal(
    <div className="fixed inset-0 z-[100]" role="dialog" aria-modal="true" aria-label={`Tour: ${tour.label}`}>
      <div className="absolute inset-0" onClick={(e) => e.stopPropagation()} />
      {rect ? (
        <div
          className="pointer-events-none absolute rounded-2xl ring-2 ring-white transition-all duration-300 ease-out"
          style={{ top: rect.top, left: rect.left, width: rect.width, height: rect.height, boxShadow: "0 0 0 9999px rgba(9,9,11,0.66)" }}
        >
          <div className="tour-ring absolute inset-0 rounded-2xl" />
        </div>
      ) : (
        <div className="absolute inset-0 bg-zinc-950/70" />
      )}

      <div ref={cardRef} className="absolute transition-[top,left] duration-300 ease-out" style={{ top, left, width: W }}>
        {/* seta apontando para o alvo */}
        {rect && (side === "below" || side === "above") && (
          <div className={cn("absolute z-20", side === "below" ? "-top-[34px]" : "-bottom-[34px]")} style={{ left: arrowX - 14 }} aria-hidden>
            <span className={cn("flex size-7 items-center justify-center rounded-full bg-brand text-brand-fg shadow-lg ring-2 ring-white", side === "below" ? "tour-point-up" : "tour-point-down")}>
              <Pointer className={cn("size-4", side === "above" && "rotate-180")} />
            </span>
          </div>
        )}
        {rect && (side === "right" || side === "left") && (
          <div className={cn("absolute z-20", side === "right" ? "-left-[34px]" : "-right-[34px]")} style={{ top: arrowY - 14 }} aria-hidden>
            <span className={cn("flex size-7 items-center justify-center rounded-full bg-brand text-brand-fg shadow-lg ring-2 ring-white", side === "right" ? "tour-point-left" : "tour-point-right")}>
              <Pointer className={cn("size-4", side === "right" ? "-rotate-90" : "rotate-90")} />
            </span>
          </div>
        )}

        <div className="flex rounded-3xl bg-white shadow-2xl ring-1 ring-black/5">
          {/* Korvo no painel do dialogo */}
          <div
            className="relative shrink-0 overflow-hidden rounded-l-3xl"
            style={{ width: panelW, background: "radial-gradient(120% 90% at 30% 100%, color-mix(in srgb, var(--brand) 55%, #0b1220), #09090b 70%)" }}
          >
            <div key={`k-${i}`} className="korvo-pop absolute bottom-0 left-1/2 -translate-x-1/2" style={{ height: korvoH }}>
              <div className="korvo-float h-full">
                <div className={cn("h-full", talking && "korvo-talk")} style={{ transformOrigin: "50% 95%" }}>
                  <Korvo pose={pose} className="h-full w-auto max-w-none" />
                </div>
              </div>
            </div>
            <span className="absolute inset-x-0 bottom-1.5 text-center text-[9px] font-black tracking-[0.3em] text-cyan-300/90">KORVO</span>
          </div>

          <div className="relative min-w-0 flex-1 overflow-hidden rounded-r-3xl">
            <div className="h-1.5 bg-zinc-100">
              <div className="h-full bg-gradient-to-r from-brand to-cyan-400 transition-all duration-500" style={{ width: `${pct}%` }} />
            </div>
            <div className="p-3.5 pt-3 sm:p-4 sm:pt-3.5">
              <div className="mb-1.5 flex items-center gap-1.5">
                <span className="min-w-0 truncate text-[10.5px] font-bold tracking-[0.12em] text-brand uppercase">
                  {tour.label} · {i + 1}/{steps.length}
                </span>
                <span className="relative ml-auto inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[12px] font-semibold text-amber-700 ring-1 ring-amber-200 tabular-nums">
                  <Star className="size-3.5 fill-amber-400 text-amber-400" /> {xp}
                  {xpPop > 0 && (
                    <span key={xpPop} className="xp-rise absolute -top-2 right-0 text-[12px] font-bold text-amber-600">
                      +{XP_PER_STEP}
                    </span>
                  )}
                </span>
                <button onClick={skip} className="-mr-1 shrink-0 rounded-lg p-1 text-zinc-300 hover:bg-zinc-100 hover:text-zinc-600" aria-label="Sair do tour" title="Sair do tour">
                  <X className="size-4" />
                </button>
              </div>
              <p className="text-[16px] leading-snug font-semibold tracking-tight sm:text-[17px]">{step.title}</p>
              <p
                className="mt-1 min-h-[5.6em] cursor-pointer text-[14px] leading-relaxed text-zinc-600"
                onClick={() => talking && setTyped(body.length)}
                aria-live="polite"
              >
                {body.slice(0, typed)}
                {talking && <span className="caret-blink ml-0.5 inline-block h-4 w-[2px] translate-y-0.5 bg-brand" />}
                <span className="sr-only">{body}</span>
              </p>
              <div className="mt-3 flex items-center gap-2">
                {i === 0 ? (
                  <button
                    onClick={() => (confirmSkip ? skip() : setConfirmSkip(true))}
                    className={cn("h-9 rounded-xl px-2 text-[12px] font-medium transition", confirmSkip ? "bg-red-50 text-red-600" : "text-zinc-400 hover:bg-zinc-100 hover:text-zinc-600")}
                  >
                    {confirmSkip ? "Pular e perder a conquista?" : "Pular"}
                  </button>
                ) : (
                  <button onClick={() => setI(i - 1)} className="flex size-9 shrink-0 items-center justify-center rounded-xl text-zinc-600 ring-1 ring-zinc-200 hover:bg-zinc-50" aria-label="Voltar">
                    <ArrowLeft className="size-4" />
                  </button>
                )}
                <button
                  data-tour-next
                  onClick={next}
                  className={cn(
                    "ml-auto inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl px-3.5 text-[13px] font-semibold transition active:scale-[0.97]",
                    talking ? "bg-zinc-100 text-zinc-600" : "bg-zinc-900 text-white shadow-lg shadow-zinc-900/20 hover:bg-zinc-800",
                  )}
                >
                  {talking ? (
                    <>Mostrar tudo</>
                  ) : last ? (
                    <>
                      <Sparkles className="size-4 text-amber-300" /> Concluir
                    </>
                  ) : (
                    <>
                      Próximo <span className="text-amber-300">+{XP_PER_STEP}</span> <ArrowRight className="size-4" />
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* atalho discreto: dica de leitura */}
      <p className="pointer-events-none absolute inset-x-0 bottom-3 hidden text-center text-xs text-white/60 sm:block">
        <Compass className="mr-1 inline size-3.5" /> Enter avança · Esc sai
      </p>
    </div>,
    document.body,
  );
}
