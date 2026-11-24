import { getCustomHtml, renderCustomHtml } from "@/lib/custom-page";
import { getShowcaseSupplier } from "@/lib/showcase";
import { showcaseBase } from "@/lib/showcase-base";

/**
 * HTML proprio do fornecedor. Servido com CSP "sandbox" (origem opaca): scripts do fornecedor
 * rodam isolados e nao acessam cookies, sessoes ou acoes da plataforma.
 */
export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const s = await getShowcaseSupplier(slug);
  if (!s) return new Response("Não encontrado", { status: 404 });
  const page = await getCustomHtml(s.id);
  if (!page) return new Response("Não encontrado", { status: 404 });
  const html = renderCustomHtml(page.html, s, await showcaseBase(s.slug));
  return new Response(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Content-Security-Policy": "sandbox allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox allow-top-navigation-by-user-activation; frame-ancestors 'self'",
      "X-Frame-Options": "SAMEORIGIN",
      "Cache-Control": "private, no-cache",
      "X-Robots-Tag": "noindex",
    },
  });
}
