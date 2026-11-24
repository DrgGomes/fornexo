import { publicLandingUrl } from "@/lib/showcase-base";
import { HtmlLandingPanel, LandingModeSwitch } from "@/components/supplier/html-landing";
import { LandingEditor } from "@/components/supplier/landing-editor";
import { PageHeader, TabLinks } from "@/components/ui/misc";
import { requireSupplier } from "@/lib/auth";
import { getCustomHtml, PLACEHOLDERS, starterHtml } from "@/lib/custom-page";
import { autoRules, resolveLanding } from "@/lib/landing";
import { baseUrl } from "@/lib/url";

export const metadata = { title: "Minha página" };

export default async function MyLandingPage({ searchParams }: { searchParams: Promise<{ aba?: string }> }) {
  const { supplier: s } = await requireSupplier();
  const { aba } = await searchParams;
  const origin = await baseUrl();
  const config = resolveLanding(s);
  const custom = await getCustomHtml(s.id);
  const mode = config.mode === "html" && custom ? "html" : "builder";
  const tab = aba === "html" || aba === "editor" ? aba : mode === "html" ? "html" : "editor";
  const landingUrl = publicLandingUrl(s, origin);
  return (
    <>
      <PageHeader title="Minha página de cadastro" description="A landing page que seus futuros revendedores veem ao abrir o link de cadastro." />
      <LandingModeSwitch mode={mode} hasHtml={!!custom} />
      <TabLinks
        items={[
          { href: "/f/minha-pagina?aba=editor", label: "Editar página do editor", active: tab === "editor" },
          { href: "/f/minha-pagina?aba=html", label: "Meu HTML", active: tab === "html" },
        ]}
      />
      {tab === "html" ? (
        <HtmlLandingPanel
          initialHtml={custom?.html ?? ""}
          starter={starterHtml(s.name, s.primaryColor)}
          placeholders={[...PLACEHOLDERS]}
          active={mode === "html"}
          landingUrl={landingUrl}
          previewPath={`/v/${s.slug}/cadastro`}
        />
      ) : (
        <LandingEditor
          initial={config}
          brand={{ logoUrl: s.logoUrl ?? "", bannerUrl: s.bannerUrl ?? "", primaryColor: s.primaryColor, whatsapp: s.whatsapp ?? "" }}
          landingUrl={landingUrl}
          previewPath={`/v/${s.slug}/cadastro`}
          autoRules={autoRules(s)}
        />
      )}
    </>
  );
}
