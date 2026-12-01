"use server";

import { eq, sql } from "drizzle-orm";
import { db, users } from "@/db";
import { getCurrentUser } from "@/lib/auth";
import { TOUR_IDS } from "@/lib/tours";

/** Marca um tour como visto para este usuario (vale em qualquer aparelho). */
export async function markTourSeen(id: string, completed = true) {
  const u = await getCurrentUser();
  if (!u || !TOUR_IDS.has(id)) return;
  const key = completed ? id : `${id}:skip`;
  await db
    .update(users)
    .set({ toursSeen: sql`(select coalesce(jsonb_agg(distinct x), '[]'::jsonb) from jsonb_array_elements_text(${users.toursSeen} || ${JSON.stringify([key])}::jsonb) x)` })
    .where(eq(users.id, u.id));
}

/** Volta a mostrar todos os tours. */
export async function resetTours() {
  const u = await getCurrentUser();
  if (!u) return;
  await db.update(users).set({ toursSeen: [] }).where(eq(users.id, u.id));
}
