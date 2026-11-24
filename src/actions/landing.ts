"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db, supplierPages, suppliers } from "@/db";
import { fail, run } from "@/lib/action";
import { hasCustomHtml, MAX_HTML_BYTES } from "@/lib/custom-page";
import { requireSupplier } from "@/lib/auth";
import { normalizeImageUrl } from "@/lib/images";
import { landingSchema, resolveLanding } from "@/lib/landing";

const brandSchema = z.object({
  logoUrl: z.string().trim().max(1000).default(""),
  bannerUrl: z.string().trim().max(1000).default(""),
  primaryColor: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Cor inválida"),
  whatsapp: z.string().trim().max(30).default(""),
});

export async function saveLanding(input: { landing: unknown; brand: unknown }) {
  return run(async () => {
    const { supplier } = await requireSupplier();
    const landing = landingSchema.parse(input.landing);
    const brand = brandSchema.parse(input.brand);
    // limpa listas: remove itens vazios
    landing.stats = landing.stats.filter((x) => x.value || x.label);
    landing.benefits = landing.benefits.filter((x) => x.title || x.text);
    landing.steps = landing.steps.filter((x) => x.title || x.text);
    landing.rules = landing.rules.filter(Boolean);
    landing.testimonials = landing.testimonials.filter((x) => x.text);
    landing.faq = landing.faq.filter((x) => x.q);
    await db
      .update(suppliers)
      .set({
        landing,
        logoUrl: brand.logoUrl ? normalizeImageUrl(brand.logoUrl) : null,
        bannerUrl: brand.bannerUrl ? normalizeImageUrl(brand.bannerUrl) : null,
        primaryColor: brand.primaryColor,
        whatsapp: brand.whatsapp || null,
      })
      .where(eq(suppliers.id, supplier.id));
    revalidatePath(`/v/${supplier.slug}`);
  }, "Página publicada");
}

export async function resetLanding() {
  return run(async () => {
    const { supplier } = await requireSupplier();
    await db.update(suppliers).set({ landing: null }).where(eq(suppliers.id, supplier.id));
  }, "Textos padrão restaurados");
}

export async function saveCustomHtml(input: { html: string; publish: boolean }) {
  return run(async () => {
    const { supplier } = await requireSupplier();
    const html = String(input.html ?? "");
    if (!html.trim()) fail("Cole o código ou envie o arquivo .html.");
    if (Buffer.byteLength(html, "utf8") > MAX_HTML_BYTES) fail("O HTML passou de 1,5 MB. Use links para as imagens em vez de colocá-las dentro do código.");
    if (!/<[a-z!][\s\S]*>/i.test(html)) fail("Isso não parece um código HTML.");
    await db
      .insert(supplierPages)
      .values({ supplierId: supplier.id, html, updatedAt: new Date() })
      .onConflictDoUpdate({ target: supplierPages.supplierId, set: { html, updatedAt: new Date() } });
    if (input.publish) {
      const landing = { ...resolveLanding(supplier), mode: "html" as const };
      await db.update(suppliers).set({ landing }).where(eq(suppliers.id, supplier.id));
    }
    revalidatePath(`/v/${supplier.slug}`, "layout");
    revalidatePath("/f/minha-pagina");
  }, input.publish ? "Sua página foi publicada" : "HTML salvo");
}

export async function setLandingMode(mode: "builder" | "html") {
  return run(async () => {
    const { supplier } = await requireSupplier();
    if (mode === "html" && !(await hasCustomHtml(supplier.id))) fail("Envie o seu HTML antes de ativar.");
    const landing = { ...resolveLanding(supplier), mode };
    await db.update(suppliers).set({ landing }).where(eq(suppliers.id, supplier.id));
    revalidatePath(`/v/${supplier.slug}`, "layout");
    revalidatePath("/f/minha-pagina");
  }, mode === "html" ? "Usando a sua página em HTML" : "Usando a página do editor");
}

export async function deleteCustomHtml() {
  return run(async () => {
    const { supplier } = await requireSupplier();
    await db.delete(supplierPages).where(eq(supplierPages.supplierId, supplier.id));
    const landing = { ...resolveLanding(supplier), mode: "builder" as const };
    await db.update(suppliers).set({ landing }).where(eq(suppliers.id, supplier.id));
    revalidatePath(`/v/${supplier.slug}`, "layout");
    revalidatePath("/f/minha-pagina");
  }, "HTML removido");
}
