import Link from "next/link";
import { LogIn } from "lucide-react";

/** Faixa fina no topo da landing em HTML próprio: leva o revendedor que já tem conta ao login. */
export function LoginBar() {
  return (
    <div className="bg-brand text-brand-fg">
      <div className="mx-auto flex h-12 max-w-6xl items-center justify-end gap-3 px-4 sm:px-6">
        <span className="text-sm font-medium opacity-85">Já é revendedor?</span>
        <Link
          href="/entrar?next=/r"
          className="inline-flex h-9 items-center gap-1.5 rounded-full bg-brand-fg px-5 text-sm font-semibold text-brand transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-fg"
        >
          <LogIn className="size-4" aria-hidden="true" />
          Entrar
        </Link>
      </div>
    </div>
  );
}
