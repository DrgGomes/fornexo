import { eq } from "drizzle-orm";
import { db, supplierPages } from "@/db";
import { whatsappLink } from "@/lib/utils";

export const MAX_HTML_BYTES = 1_500_000;

/** Atalhos que o fornecedor pode usar no HTML e que viram links reais. */
export const PLACEHOLDERS = [
  { key: "{{CADASTRO}}", label: "Vai para o formulário de cadastro" },
  { key: "{{CATALOGO}}", label: "Catálogo de produtos" },
  { key: "{{ENTRAR}}", label: "Login do revendedor" },
  { key: "{{WHATSAPP}}", label: "Conversa no seu WhatsApp" },
  { key: "{{NOME}}", label: "Nome da sua empresa" },
] as const;

export async function getCustomHtml(supplierId: string) {
  const [row] = await db.select({ html: supplierPages.html, updatedAt: supplierPages.updatedAt }).from(supplierPages).where(eq(supplierPages.supplierId, supplierId));
  return row ?? null;
}

export async function hasCustomHtml(supplierId: string) {
  const [row] = await db.select({ at: supplierPages.updatedAt }).from(supplierPages).where(eq(supplierPages.supplierId, supplierId));
  return !!row;
}

const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Script injetado: ajusta altura do iframe e leva os botoes de cadastro ao formulario. */
const BRIDGE = `<script>(function(){
function h(){var b=document.body,d=document.documentElement;return Math.max(b?b.scrollHeight:0,d.scrollHeight,b?b.offsetHeight:0,d.offsetHeight)}
var last=0;function send(){var v=h();if(Math.abs(v-last)>2){last=v;parent.postMessage({fx:"height",v:v},"*")}}
addEventListener("load",send);addEventListener("DOMContentLoaded",send);addEventListener("message",function(e){if(e.data&&e.data.fx==="ping"){last=0;send()}});addEventListener("resize",send);setInterval(send,700);
if(window.ResizeObserver){new ResizeObserver(send).observe(document.documentElement)}
document.addEventListener("click",function(e){var a=e.target&&e.target.closest?e.target.closest("a"):null;if(!a)return;var href=a.getAttribute("href")||"";
if(href.indexOf("#cadastro")!==-1){e.preventDefault();parent.postMessage({fx:"signup"},"*")}},true);
})();</script>`;

export function renderCustomHtml(html: string, s: { name: string; whatsapp: string | null }, base: string) {
  const root = base || "";
  const map: Record<string, string> = {
    "{{CADASTRO}}": `${root}/cadastro#cadastro`,
    "{{CATALOGO}}": `${root}/catalogo`,
    "{{ENTRAR}}": "/entrar?next=/r",
    "{{WHATSAPP}}": whatsappLink(s.whatsapp, `Olá! Vi a página de revenda da ${s.name} e quero saber mais.`) ?? `${root}/cadastro#cadastro`,
    "{{NOME}}": esc(s.name),
  };
  let out = html.replace(/\{\{\s*(CADASTRO|CATALOGO|ENTRAR|WHATSAPP|NOME)\s*\}\}/gi, (m) => map[`{{${m.replace(/[{}\s]/g, "").toUpperCase()}}}`] ?? m);
  // todos os links abrem na pagina inteira (fora do quadro)
  const headInject = `<base target="_top"><meta name="viewport" content="width=device-width, initial-scale=1">`;
  if (/<head[^>]*>/i.test(out)) out = out.replace(/<head[^>]*>/i, (m) => m + headInject);
  else out = headInject + out;
  if (/<\/body>/i.test(out)) out = out.replace(/<\/body>/i, BRIDGE + "</body>");
  else out += BRIDGE;
  if (!/^\s*<!doctype/i.test(out)) out = "<!DOCTYPE html>" + out;
  return out;
}

export function starterHtml(name: string, color: string) {
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <title>{{NOME}} | Seja revendedor</title>
  <style>
    * { box-sizing: border-box; margin: 0; }
    body { font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif; color: #18181b; }
    .hero { padding: 80px 24px; text-align: center; background: linear-gradient(180deg, ${color}22, #fff); }
    h1 { font-size: clamp(32px, 6vw, 56px); line-height: 1.1; max-width: 900px; margin: 0 auto; }
    p { font-size: 18px; color: #52525b; max-width: 640px; margin: 20px auto 0; }
    .btn { display: inline-block; margin-top: 32px; padding: 16px 28px; border-radius: 14px; background: ${color}; color: #fff; font-weight: 600; text-decoration: none; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 16px; max-width: 1000px; margin: 0 auto; padding: 56px 24px; }
    .card { padding: 24px; border-radius: 20px; background: #f4f4f5; }
    .card h3 { font-size: 18px; }
    .card p { font-size: 15px; margin: 8px 0 0; }
  </style>
</head>
<body>
  <section class="hero">
    <h1>Revenda os produtos da {{NOME}} sem ter estoque</h1>
    <p>Você vende no marketplace, nós separamos, embalamos e enviamos para o seu cliente.</p>
    <a class="btn" href="{{CADASTRO}}">Quero ser revendedor</a>
  </section>
  <section class="grid">
    <div class="card"><h3>Sem estoque</h3><p>Você só compra depois que vende.</p></div>
    <div class="card"><h3>Envio rápido</h3><p>Postamos com a etiqueta do seu marketplace.</p></div>
    <div class="card"><h3>Anúncio pronto</h3><p>Fotos, títulos e descrições para copiar.</p></div>
  </section>
  <!-- O formulário de cadastro aparece automaticamente logo abaixo desta página. -->
</body>
</html>
`;
}
