"use client";

import { useEffect, useState } from "react";
import { UserPlus } from "lucide-react";
import { cn } from "@/lib/utils";

/** Botão flutuante "Cadastrar": leva direto ao formulário e some quando ele está na tela. */
export function FloatingSignup({ label = "Cadastrar" }: { label?: string }) {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const target = document.getElementById("cadastro");
    if (!target) return;
    const io = new IntersectionObserver(([e]) => setHidden(e.isIntersecting), { threshold: 0.15 });
    io.observe(target);
    return () => io.disconnect();
  }, []);

  function go(e: React.MouseEvent<HTMLAnchorElement>) {
    const target = document.getElementById("cadastro");
    if (!target) return;
    e.preventDefault();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    history.replaceState(null, "", "#cadastro");
    // já deixa o cursor no primeiro campo do formulário
    window.setTimeout(() => target.querySelector<HTMLInputElement>("input:not([type=hidden])")?.focus({ preventScroll: true }), reduce ? 0 : 700);
  }

  return (
    <a
      href="#cadastro"
      onClick={go}
      aria-hidden={hidden || undefined}
      tabIndex={hidden ? -1 : undefined}
      className={cn(
        "fixed z-40 inline-flex h-14 items-center justify-center gap-2 rounded-full bg-brand px-7 text-base font-semibold text-brand-fg shadow-lg shadow-black/25 ring-1 ring-black/5 transition duration-300 hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
        "right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] left-4 sm:left-auto sm:right-6 sm:bottom-6",
        hidden ? "pointer-events-none translate-y-4 opacity-0" : "translate-y-0 opacity-100",
      )}
    >
      <UserPlus className="size-5" aria-hidden="true" />
      {label}
    </a>
  );
}
