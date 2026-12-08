// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { db } from "../db/index";
import { schema_exports } from "../db/schema";
import { and, eq } from "drizzle-orm";

async function getDramaStylePrompt(dramaId) {
  if (!dramaId) return "";
  let [drama] = await db.select().from(schema_exports.dramas).where(eq(schema_exports.dramas.id, dramaId));
  if (!drama?.style) return "";
  let [preset] = await db.select().from(schema_exports.stylePresets).where(and(eq(schema_exports.stylePresets.value, drama.style), eq(schema_exports.stylePresets.isActive, !0)));
  return preset?.prompt || "";
}

export { getDramaStylePrompt };
