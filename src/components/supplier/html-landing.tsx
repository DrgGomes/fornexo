"use client";

import { useRef, useState } from "react";
import { Code2, Download, ExternalLink, FileUp, LayoutTemplate, ShieldCheck, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deleteCustomHtml, saveCustomHtml, setLandingMode } from "@/actions/landing";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { CopyButton } from "@/components/ui/copy-button";
import { useAction } from "@/components/ui/use-action";
import { cn } from "@/lib/utils";

export function LandingModeSwitch({ mode, hasHtml }: { mode: "builder" | "html"; hasHtml: boolean }) {
  const { exec, pending } = useAction();
  const opts = [
    { id: "builder" as const, icon: LayoutTemplate, title: "Página do editor", text: "Montada aqui, com seus textos, produtos e regras" },
    { id: "html" as const, icon: Code2, title: "Meu HTML", text: hasHtml ? "A landing que você criou, com o cadastro logo abaixo" : "Envie o arquivo ou cole o código da sua landing" },
  ];
  return (
    <div data-tour="landing-mode" className="mb-5 grid gap-3 sm:grid-cols-2">
      {opts.map((o) => {
        const active = mode === o.id;
        const disabled = o.id === "html" && !hasHtml;
        return (
          <button
            key={o.id}
            type="button"
            disabled={pending || active || disabled}
            onClick={() => exec(() => setLandingMode(o.id))}
            className={cn(
              "flex items-start gap-3 rounded-2xl bg-white p-4 text-left ring-1 transition",
              active ? "ring-2 ring-zinc-900" : "ring-zinc-200 hover:ring-zinc-300",
              disabled && "cursor-not-allowed opacity-60",
            )}
          >
            <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-xl", active ? "bg-zinc-900 text-white" : "bg-zinc-100 text-zinc-500")}>
              <o.icon className="size-5" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-2 text-[15px] font-semibold">
                {o.title}
                {active && <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">No ar</span>}
              </span>
              <span className="mt-0.5 block text-[13px] text-zinc-500">{o.text}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

export function HtmlLandingPanel({
  initialHtml,
  starter,
  placeholders,
  active,
  landingUrl,
  previewPath,
}: {
  initialHtml: string;
  starter: string;
  placeholders: { key: string; label: string }[];
  active: boolean;
  landingUrl: string;
  previewPath: string;
}) {
  const [html, setHtml] = useState(initialHtml);
  const [saved, setSaved] = useState(initialHtml);
  const [previewKey, setPreviewKey] = useState(0);
  const fileRef = useRef<HTMLInputElement>(null);
  const { exec, pending } = useAction();
  const dirty = html !== saved;
  const kb = Math.round(new Blob([html]).size / 1024);

  async function pickFile(f: File | undefined) {
    if (!f) return;
    if (!/\.(html?|txt)$/i.test(f.name) && !f.type.includes("html")) return toast.error("Envie um arquivo .html");
    if (f.size > 1_500_000) return toast.error("Arquivo maior que 1,5 MB. Use links para as imagens.");
    setHtml(await f.text());
    toast.success(`${f.name} carregado. Confira e publique.`);
    if (fileRef.current) fileRef.current.value = "";
  }

  function download(name: string, text: string) {
    const url = URL.createObjectURL(new Blob([text], { type: "text/html" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: name });
    a.click();
    URL.revokeObjectURL(url);
  }

  const save = (publish: boolean) =>
    exec(() => saveCustomHtml({ html, publish }), {
      onSuccess: () => {
        setSaved(html);
        setPreviewKey((k) => k + 1);
      },
    });

  return (
    <div className="grid gap-5 pb-24 xl:grid-cols-[minmax(0,1fr)_420px]">
      <div className="flex min-w-0 flex-col gap-4">
        <Card>
          <CardHeader title="Sua landing em HTML" description="Envie o arquivo .html ou cole o código. O formulário de cadastro aparece automaticamente logo abaixo." />
          <CardBody className="grid gap-3 pt-0">
            <input ref={fileRef} type="file" accept=".html,.htm,text/html" className="hidden" onChange={(e) => pickFile(e.target.files?.[0])} />
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" size="sm" onClick={() => fileRef.current?.click()}>
                <FileUp /> Enviar arquivo .html
              </Button>
              <Button variant="secondary" size="sm" onClick={() => download("modelo-landing.html", starter)}>
                <Download /> Baixar modelo
              </Button>
              {!html.trim() && (
                <Button variant="secondary" size="sm" onClick={() => setHtml(starter)}>
                  <Code2 /> Começar pelo modelo
                </Button>
              )}
              {saved && (
                <Button variant="secondary" size="sm" onClick={() => download("minha-landing.html", saved)}>
                  <Download /> Baixar meu HTML
                </Button>
              )}
            </div>
            <textarea
              value={html}
              onChange={(e) => setHtml(e.target.value)}
              spellCheck={false}
              placeholder="<!DOCTYPE html>&#10;<html>&#10;  ...cole aqui o código da sua landing page..."
              className="h-[46vh] min-h-72 w-full resize-y rounded-xl bg-zinc-950 p-4 font-mono text-[12.5px] leading-relaxed text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-brand"
            />
            <p className="text-xs text-zinc-500">
              {kb} KB de 1.500 KB{dirty && <span className="ml-2 font-medium text-amber-600">Alterações não publicadas</span>}
            </p>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Atalhos para usar no seu HTML" description="Coloque no href dos botões. Eles viram os links certos da sua loja." />
          <CardBody className="grid gap-2 pt-0">
            {placeholders.map((p) => (
              <div key={p.key} className="flex items-center gap-3 rounded-xl bg-zinc-50 px-3 py-2 ring-1 ring-zinc-100">
                <code className="font-mono text-[13px] font-semibold">{p.key}</code>
                <span className="min-w-0 flex-1 truncate text-[13px] text-zinc-500">{p.label}</span>
                <CopyButton text={p.key} compact className="size-7" />
              </div>
            ))}
            <p className="mt-1 text-xs text-zinc-500">
              Exemplo: <code className="rounded bg-zinc-100 px-1">{'<a href="{{CADASTRO}}">Quero revender</a>'}</code>. Imagens, fontes e CSS externos precisam ser links completos (https://...).
            </p>
          </CardBody>
        </Card>

        <div className="flex items-start gap-2 rounded-xl bg-zinc-50 p-3 text-[13px] text-zinc-600 ring-1 ring-zinc-100">
          <ShieldCheck className="mt-0.5 size-4 shrink-0 text-emerald-600" />
          <span>Seu HTML roda isolado da plataforma: scripts dele funcionam (animações, pixels, chat), mas não têm acesso a logins e dados dos revendedores.</span>
        </div>

        {saved && (
          <button
            type="button"
            onClick={() => confirm("Apagar seu HTML? A página volta a ser a do editor.") && exec(() => deleteCustomHtml(), { onSuccess: () => (setHtml(""), setSaved("")) })}
            className="inline-flex items-center gap-1.5 self-start text-[13px] font-medium text-red-600 hover:underline"
          >
            <Trash2 className="size-4" /> Apagar meu HTML
          </button>
        )}
      </div>

      <div className="hidden xl:block">
        <div className="sticky top-24">
          <p className="mb-2 text-sm font-semibold">Prévia{!active && saved ? " (ainda não está no ar)" : ""}</p>
          <div className="overflow-hidden rounded-3xl bg-white shadow-xl ring-1 ring-zinc-200" style={{ height: "calc(100dvh - 12rem)" }}>
            {saved ? (
              <iframe key={previewKey} src={active ? previewPath : `${previewPath.replace(/\/cadastro$/, "")}/lp`} title="Prévia" className="h-full w-full border-0" sandbox={active ? undefined : "allow-scripts"} />
            ) : (
              <div className="flex h-full items-center justify-center p-8 text-center text-sm text-zinc-500">Envie ou cole seu HTML e clique em salvar para ver a prévia.</div>
            )}
          </div>
        </div>
      </div>

      <div className="pb-safe fixed inset-x-0 bottom-16 z-30 border-t border-zinc-200 bg-white/95 backdrop-blur lg:bottom-0 lg:left-[264px]">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 lg:px-8">
          <a href={landingUrl} target="_blank" rel="noreferrer" className="hidden items-center gap-1.5 text-sm text-zinc-500 hover:text-zinc-900 sm:inline-flex">
            <ExternalLink className="size-4" /> Ver página no ar
          </a>
          <div className="flex w-full gap-2 sm:w-auto">
            <Button variant="secondary" onClick={() => save(false)} loading={pending} disabled={!html.trim() || !dirty} className="flex-1 sm:flex-none">
              Salvar rascunho
            </Button>
            <Button onClick={() => save(true)} loading={pending} disabled={!html.trim() || (!dirty && active)} className="flex-1 sm:flex-none">
              {active ? "Publicar alterações" : "Salvar e colocar no ar"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
