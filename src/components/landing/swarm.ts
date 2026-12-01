// O enxame: cursores com nome (a equipe e o sistema) que montam a página na frente
// de quem visita. Cada bloco marcado com data-camada ganha uma caixa de seleção com
// a medida ao vivo e então aparece (texto digitado, título aceso, bloco). Listas com
// data-duplica: o 1º item nasce do zero e os outros saem de uma cópia arrastada.
import gsap from "gsap";

export const AGENTS = [
  { name: "Ana · separação", color: "#F41C52" },
  { name: "Léo · embalagem", color: "#C6FF3D" },
  { name: "Bia · etiquetas", color: "#5CE1E6" },
  { name: "PIX automático", color: "#3DDC97" },
  { name: "Korvo", color: "#B9A6FF" },
  { name: "Revendedor 07", color: "#FF8A5B" },
  { name: "Caio · estoque", color: "#FFE066" },
  { name: "Duda · SAC", color: "#3EA2FF" },
  { name: "Revendedor 12", color: "#FF6BB5" },
  { name: "Vitrine", color: "#9BE7FF" },
];

type Agent = { el: HTMLDivElement; busy: boolean; x: number; y: number; color: string; name: string };
type Task = { el: HTMLElement; kind: string; copyFrom?: HTMLElement };
type Listener = (s: { agents: number; done: number; total: number }) => void;

const SEL = "#3EA2FF";

function cursorSvg(color: string) {
  return `<svg width="22" height="24" viewBox="0 0 22 24" aria-hidden="true"><path d="M2 2l16 8.2-7.1 1.7L7.7 19z" fill="${color}" stroke="#0b0b0f" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
}

/** Quebra o texto de um elemento simples em letras, para digitar/acender. */
function splitChars(el: HTMLElement) {
  if (el.dataset.split) return Array.from(el.querySelectorAll<HTMLElement>("x-l"));
  const out: HTMLElement[] = [];
  const walk = (node: Node) => {
    for (const child of Array.from(node.childNodes)) {
      if (child.nodeType === 3) {
        const txt = child.textContent || "";
        if (!txt.trim()) continue;
        const frag = document.createDocumentFragment();
        for (const word of txt.split(/(\s+)/)) {
          if (!word) continue;
          if (/^\s+$/.test(word)) {
            frag.appendChild(document.createTextNode(word));
            continue;
          }
          const w = document.createElement("x-w");
          w.style.display = "inline-block";
          w.style.whiteSpace = "nowrap";
          for (const ch of word) {
            const l = document.createElement("x-l");
            l.textContent = ch;
            w.appendChild(l);
            out.push(l);
          }
          frag.appendChild(w);
        }
        child.replaceWith(frag);
      } else if (child.nodeType === 1 && (child as HTMLElement).tagName !== "SVG") {
        walk(child);
      }
    }
  };
  walk(el);
  el.dataset.split = "1";
  return out;
}

export function createSwarm(opts: { mobile: boolean; onChange?: Listener }) {
  const layer = document.createElement("div");
  layer.setAttribute("aria-hidden", "true");
  layer.className = "fx-swarm";
  document.body.appendChild(layer);

  const agents: Agent[] = [];
  const count = opts.mobile ? 4 : 8;
  let total = 0;
  let done = 0;
  const queue: Task[] = [];
  const doneSet = new WeakSet<HTMLElement>();
  const emit = () => opts.onChange?.({ agents: agents.length, done, total });

  function addAgent(i: number) {
    const a = AGENTS[i % AGENTS.length];
    const el = document.createElement("div");
    el.className = "fx-agent";
    el.innerHTML = `${cursorSvg(a.color)}<span style="background:${a.color}">${a.name}</span>`;
    layer.appendChild(el);
    // entra por uma borda
    const side = i % 4;
    const W = window.innerWidth, H = window.innerHeight;
    const x = side === 0 ? -40 : side === 1 ? W + 40 : Math.random() * W;
    const y = side === 2 ? -40 : side === 3 ? H + 40 : Math.random() * H;
    const ag: Agent = { el, busy: false, x, y, color: a.color, name: a.name };
    gsap.set(el, { x, y });
    agents.push(ag);
    idle(ag);
    return ag;
  }

  function moveTo(ag: Agent, x: number, y: number, dur: number) {
    ag.x = x;
    ag.y = y;
    return new Promise<void>((res) => {
      gsap.to(ag.el, { x, duration: dur, ease: "power2.inOut", overwrite: "auto" });
      gsap.to(ag.el, { y, duration: dur, ease: "power1.out", onComplete: res });
    });
  }

  function idle(ag: Agent) {
    if (ag.busy) return;
    const W = window.innerWidth, H = window.innerHeight;
    const x = W * (0.55 + Math.random() * 0.4);
    const y = H * (0.6 + Math.random() * 0.32);
    gsap.to(ag.el, {
      x,
      y,
      duration: 2.2 + Math.random() * 1.8,
      ease: "sine.inOut",
      onComplete: () => {
        if (!ag.busy) idle(ag);
      },
    });
    ag.x = x;
    ag.y = y;
  }

  function reveal(t: Task, instant = false) {
    const el = t.el;
    if (doneSet.has(el)) return;
    doneSet.add(el);
    done++;
    emit();
    el.classList.add("fx-on");
    if (instant) {
      gsap.set(el, { opacity: 1, clearProps: "transform,filter" });
      el.querySelectorAll<HTMLElement>("x-l").forEach((l) => (l.style.opacity = "1"));
      return;
    }
    if (t.kind === "texto" || t.kind === "titulo") {
      const ls = splitChars(el);
      gsap.set(el, { opacity: 1 });
      gsap.set(ls, { opacity: 0 });
      const per = Math.min(t.kind === "titulo" ? 0.035 : 0.012, 0.9 / Math.max(1, ls.length));
      if (t.kind === "titulo") {
        gsap.to(ls, {
          opacity: 1,
          duration: 0.18,
          stagger: per,
          ease: "none",
          keyframes: { textShadow: ["0 0 0 rgba(244,28,82,0)", "0 0 22px rgba(244,28,82,0.9)", "0 0 0 rgba(244,28,82,0)"] },
        });
      } else {
        gsap.to(ls, { opacity: 1, duration: 0.01, stagger: per, ease: "none" });
      }
    } else {
      gsap.fromTo(el, { opacity: 0, scale: 0.97, filter: "blur(6px)" }, { opacity: 1, scale: 1, filter: "blur(0px)", duration: 0.5, ease: "power3.out", clearProps: "transform,filter" });
    }
  }

  function selection(rect: DOMRect, color = SEL) {
    const box = document.createElement("div");
    box.className = "fx-sel";
    box.style.borderColor = color;
    box.innerHTML = `<i></i><i></i><i></i><i></i><b></b>`;
    layer.appendChild(box);
    gsap.set(box, { x: rect.left, y: rect.top, width: 0, height: 0 });
    return box;
  }

  function offscreen(el: HTMLElement) {
    const r = el.getBoundingClientRect();
    return r.bottom < -40 || r.top > window.innerHeight + 40;
  }

  async function runTask(ag: Agent, t: Task) {
    ag.busy = true;
    gsap.killTweensOf(ag.el);
    const el = t.el;
    if (offscreen(el) || doneSet.has(el)) {
      reveal(t, true);
      ag.busy = false;
      return;
    }
    const r0 = el.getBoundingClientRect();
    if (t.copyFrom && doneSet.has(t.copyFrom)) {
      // duplicar: pega o item pronto e arrasta uma cópia até a vaga
      const src = t.copyFrom.getBoundingClientRect();
      await moveTo(ag, src.left + src.width * 0.5, src.top + src.height * 0.5, 0.45);
      const ghost = t.copyFrom.cloneNode(true) as HTMLElement;
      ghost.className += " fx-ghost";
      ghost.style.width = `${src.width}px`;
      ghost.style.height = `${src.height}px`;
      layer.appendChild(ghost);
      gsap.set(ghost, { x: src.left, y: src.top, opacity: 0.85 });
      ag.el.classList.add("is-copy");
      const dx = r0.left - src.left, dy = r0.top - src.top;
      await Promise.all([
        moveTo(ag, ag.x + dx, ag.y + dy, 0.6),
        new Promise<void>((res) => gsap.to(ghost, { x: r0.left, y: r0.top, width: r0.width, height: r0.height, duration: 0.6, ease: "power2.inOut", onComplete: res })),
      ]);
      ag.el.classList.remove("is-copy");
      const box = selection(r0, "#ff3e9a");
      gsap.set(box, { width: r0.width, height: r0.height });
      reveal(t, true);
      gsap.fromTo(el, { opacity: 0.4 }, { opacity: 1, duration: 0.3 });
      gsap.to(ghost, { opacity: 0, duration: 0.25, onComplete: () => ghost.remove() });
      gsap.to(box, { opacity: 0, duration: 0.4, delay: 0.25, onComplete: () => box.remove() });
    } else {
      await moveTo(ag, r0.left, r0.top, 0.45 + Math.random() * 0.3);
      if (offscreen(el)) {
        reveal(t, true);
        ag.busy = false;
        idle(ag);
        return;
      }
      const r = el.getBoundingClientRect();
      const box = selection(r);
      const tag = box.querySelector("b")!;
      const o = { w: 0, h: 0 };
      await Promise.all([
        moveTo(ag, r.right, r.bottom, 0.45),
        new Promise<void>((res) =>
          gsap.to(o, {
            w: r.width,
            h: r.height,
            duration: 0.45,
            ease: "power2.inOut",
            onUpdate: () => {
              gsap.set(box, { width: o.w, height: o.h });
              tag.textContent = `${Math.round(o.w)} × ${Math.round(o.h)}`;
            },
            onComplete: res,
          }),
        ),
      ]);
      reveal(t);
      gsap.to(box, { opacity: 0, duration: 0.35, delay: 0.35, onComplete: () => box.remove() });
      await new Promise((res) => setTimeout(res, 160));
    }
    ag.busy = false;
    pump();
    if (!ag.busy) idle(ag);
  }

  function pump() {
    while (queue.length) {
      const free = agents.find((a) => !a.busy);
      if (!free) return;
      const t = queue.shift()!;
      void runTask(free, t);
    }
  }

  function tasksFor(section: HTMLElement): Task[] {
    const out: Task[] = [];
    section.querySelectorAll<HTMLElement>("[data-camada]").forEach((el) => {
      const list = el.parentElement?.closest<HTMLElement>("[data-duplica]");
      let copyFrom: HTMLElement | undefined;
      if (list && el.parentElement === list) {
        const first = list.firstElementChild as HTMLElement | null;
        if (first && first !== el) copyFrom = first;
      }
      out.push({ el, kind: el.dataset.camada || "bloco", copyFrom });
    });
    return out;
  }

  const sections = Array.from(document.querySelectorAll<HTMLElement>("[data-montagem]"));
  sections.forEach((s) => (total += s.querySelectorAll("[data-camada]").length));
  emit();

  const started = new WeakSet<HTMLElement>();
  const io = new IntersectionObserver(
    (entries) => {
      for (const en of entries) {
        const s = en.target as HTMLElement;
        if (!en.isIntersecting || started.has(s)) continue;
        started.add(s);
        // reforço de agentes a cada seção
        const extra = opts.mobile ? 0 : Number(s.dataset.reforco || 0);
        for (let i = 0; i < extra && agents.length < AGENTS.length; i++) addAgent(agents.length);
        emit();
        queue.push(...tasksFor(s).filter((t) => !doneSet.has(t.el)));
        pump();
      }
    },
    { rootMargin: "0px 0px -38% 0px" },
  );
  sections.forEach((s) => io.observe(s));

  // rolou para longe: o que ficou para trás fecha na hora
  const onScroll = () => {
    for (let i = queue.length - 1; i >= 0; i--) {
      const r = queue[i].el.getBoundingClientRect();
      if (r.bottom < 0) reveal(queue.splice(i, 1)[0], true);
    }
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  const onResize = () => agents.forEach((a) => !a.busy && idle(a));
  window.addEventListener("resize", onResize);

  for (let i = 0; i < count; i++) addAgent(i);

  return {
    rebuild() {
      queue.length = 0;
      done = 0;
      document.querySelectorAll<HTMLElement>("[data-montagem] [data-camada]").forEach((el) => {
        doneSet.delete(el);
        el.classList.remove("fx-on");
        gsap.set(el, { opacity: 0 });
      });
      sections.forEach((s) => {
        started.delete(s);
        io.unobserve(s);
        io.observe(s);
      });
      emit();
    },
    finishAll() {
      queue.splice(0).forEach((t) => reveal(t, true));
      document.querySelectorAll<HTMLElement>("[data-montagem] [data-camada]").forEach((el) => reveal({ el, kind: "bloco" }, true));
    },
    dispose() {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      agents.forEach((a) => gsap.killTweensOf(a.el));
      layer.remove();
    },
  };
}
