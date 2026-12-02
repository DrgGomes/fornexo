import { CustomLandingFrame } from "@/components/landing/custom-landing";
import { FloatingSignup } from "@/components/landing/floating-signup";
import { LoginBar } from "@/components/landing/login-bar";
import { SignupSection, SupplierLanding } from "@/components/landing/supplier-landing";
import type { SupplierRow } from "@/lib/auth";
import { hasCustomHtml } from "@/lib/custom-page";
import { resolveLanding } from "@/lib/landing";
import { loadLanding } from "@/lib/landing-data";
import { showcaseBase } from "@/lib/showcase-base";

/** Landing do fornecedor: a montada no editor ou o HTML proprio dele. */
export async function LandingPage({ supplier: s }: { supplier: SupplierRow }) {
  const base = await showcaseBase(s.slug);
  const config = resolveLanding(s);
  if (config.mode === "html" && (await hasCustomHtml(s.id))) {
    return (
      <>
        {/* o HTML do fornecedor ja tem cabecalho e rodape proprios */}
        <style>{"[data-fx-chrome]{display:none!important}"}</style>
        <LoginBar />
        <CustomLandingFrame src={`${base}/lp`} title={s.name} />
        <SignupSection supplier={s} config={config} />
        <FloatingSignup />
      </>
    );
  }
  return <SupplierLanding supplier={s} base={base} {...await loadLanding(s)} />;
}
