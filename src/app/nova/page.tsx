import type { Metadata, Viewport } from "next";
import { FxLanding } from "@/components/landing/fx-landing";
import { TRIAL_DAYS } from "@/lib/constants";

export const metadata: Metadata = {
  title: { absolute: "Fornexo | sua operação de drop e atacado organizada" },
  description: "Pedido com etiqueta e PIX confirmado, separação por lista e revendedor acompanhando sozinho. Dropshipping e atacado sem papel e sem WhatsApp.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#0b0b0f" };

export default function NovaHome() {
  return <FxLanding trialDays={TRIAL_DAYS} />;
}
