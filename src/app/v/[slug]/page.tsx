import { notFound } from "next/navigation";
import { LandingPage } from "@/components/landing/landing-page";
import { getShowcaseSupplier } from "@/lib/showcase";

export default async function SupplierLandingPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const s = await getShowcaseSupplier(slug);
  if (!s) notFound();
  return <LandingPage supplier={s} />;
}
