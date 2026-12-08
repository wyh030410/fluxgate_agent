// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { db, getInsertId } from "../db/index";
import { schema_exports } from "../db/schema";
import { applyCatalog, getCatalogStatus, parseCatalogJson, setCatalogPubkey, setCatalogUrl, syncRemoteCatalog, validateCatalogWithPubkey } from "../services/style-catalog";
import { badRequest, conflict, created, notFound, now, success } from "../utils/response";
import { toSnakeCase2 } from "../utils/transform";
import { Hono } from "hono";
import { eq } from "drizzle-orm";

var app9 = new Hono();
function generateCustomValue() {
  let chars = "abcdefghijklmnopqrstuvwxyz0123456789";
  return `custom-${Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join("")}`;
}
function isHttpsUrl(url2) {
  try {
    return new URL(url2).protocol === "https:";
  } catch {
    return !1;
  }
}
function formatRow(r) {
  return {
    ...toSnakeCase2(r),
    tags: r.tags ? (() => {
      try {
        return JSON.parse(r.tags);
      } catch {
        return [];
      }
    })() : []
  };
}
app9.get("/", async (c10) => {
  let all = c10.req.query("all") === "1", rows = await db.select().from(schema_exports.stylePresets), filtered = all ? rows : rows.filter((r) => r.isActive);
  return filtered.sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0) || a.id - b.id), success(c10, filtered.map(formatRow));
});
app9.get("/template", (c10) => success(c10, {
  template: {
    medium_render: {
      label: "\u5A92\u4ECB\u4E0E\u6E32\u67D3",
      hint: "\u63CF\u8FF0\u6574\u4F53\u89C6\u89C9\u5A92\u4ECB\uFF08\u5982 3D CG\u3001\u624B\u7ED8\u3001\u6C34\u5F69\u3001\u6F2B\u753B\u58A8\u7EBF\u7B49\uFF09\u53CA\u6E32\u67D3\u8D28\u91CF\u7EA7\u522B",
      example: "high-quality 3D CG animation still, modern game-engine cinematic render"
    },
    line_shape: {
      label: "\u7EBF\u6761\u4E0E\u9020\u578B",
      hint: "\u63CF\u8FF0\u7EBF\u7A3F\u98CE\u683C\uFF08\u7C97/\u7EC6/\u6709\u65E0\uFF09\u4E0E\u89D2\u8272\u9020\u578B\u7279\u5F81\uFF08\u5199\u5B9E/\u5361\u901A/\u5938\u5F20\u6BD4\u4F8B\u7B49\uFF09",
      example: "clean sculpted anatomy, crisp uniform black line art"
    },
    color_material: {
      label: "\u4E0A\u8272\u4E0E\u6750\u8D28",
      hint: "\u63CF\u8FF0\u4E0A\u8272\u6280\u6CD5\uFF08\u8D5B\u7490\u7490/\u6E10\u53D8/\u6C34\u5F69\u6655\u67D3\u7B49\uFF09\u4E0E\u4E3B\u8981\u6750\u8D28\u8D28\u611F",
      example: "detailed skin shader with subtle subsurface scattering, PBR materials with crisp detailed textures"
    },
    light: {
      label: "\u5149\u5F71",
      hint: "\u63CF\u8FF0\u5149\u7EBF\u7C7B\u578B\uFF08\u67D4\u5149/\u620F\u5267\u6027\u6253\u5149/\u81EA\u7136\u5149\u7B49\uFF09\u53CA\u9634\u5F71\u5904\u7406\u65B9\u5F0F",
      example: "volumetric cinematic lighting with soft rim light, rich depth of field"
    },
    palette: {
      label: "\u8272\u5F69\u8C03\u6027",
      hint: "\u63CF\u8FF0\u6574\u4F53\u8272\u5F69\u6C1B\u56F4\uFF08\u9971\u548C/\u6E05\u6DE1/\u51B7\u6696/\u7279\u5B9A\u8C03\u6027\u7B49\uFF09",
      example: "vivid saturated color palette, polished film color grading"
    },
    background: {
      label: "\u80CC\u666F\u5904\u7406",
      hint: "\u63CF\u8FF0\u80CC\u666F\u98CE\u683C\uFF08\u8BE6\u7EC6\u73AF\u5883/\u865A\u5316/\u7B80\u6D01\u7B49\uFF09\u53CA\u73AF\u5883\u827A\u672F\u8D28\u91CF",
      example: "detailed environment art, detailed hand-painted anime backgrounds"
    },
    quality_anchor: {
      label: "\u753B\u8D28\u951A\u70B9",
      hint: "\u5217\u51FA 1-3 \u4E2A\u53C2\u8003\u4F5C\u54C1\u6216\u8D28\u91CF\u6807\u51C6\uFF0C\u4F5C\u4E3A\u6574\u4F53\u753B\u8D28\u7684\u53C2\u7167",
      example: "key-visual poster quality, consistent character design across shots"
    },
    avoid: {
      label: "\u907F\u514D\u9879\uFF08avoid\uFF09",
      hint: "\u5217\u51FA\u4E0D\u5E94\u51FA\u73B0\u7684\u89C6\u89C9\u5143\u7D20\u6216\u98CE\u683C\u7279\u5F81\uFF0C\u5E2E\u52A9\u6A21\u578B\u6392\u9664\u5E72\u6270",
      example: "avoid flat lighting, avoid plastic waxy skin, avoid low-poly blurry look"
    }
  },
  usage: "\u5C06\u4E0A\u9762\u5404\u7EF4\u5EA6\u7684\u82F1\u6587\u63CF\u8FF0\u6309\u987A\u5E8F\u62FC\u63A5\u4E3A\u9017\u53F7\u5206\u9694\u7684 prompt \u5B57\u7B26\u4E32\u3002\u5148\u5199\u6B63\u5411\u63CF\u8FF0\uFF0C\u6700\u540E\u5199 avoid \u90E8\u5206\u3002"
}));
app9.get("/catalog/status", async (c10) => success(c10, getCatalogStatus()));
app9.put("/catalog/settings", async (c10) => {
  let body6 = await c10.req.json(), errors = [];
  if ("url" in body6) {
    let url2 = body6.url ? String(body6.url).trim() : "";
    url2 && (!url2.startsWith("https://") || !isHttpsUrl(url2)) ? errors.push("url \u5FC5\u987B\u662F\u6709\u6548\u7684 https:// \u5730\u5740") : setCatalogUrl(url2);
  }
  return "pubkey" in body6 && setCatalogPubkey(body6.pubkey ? String(body6.pubkey) : ""), errors.length ? badRequest(c10, errors.join("; ")) : success(c10, getCatalogStatus());
});
app9.post("/catalog/sync", async (c10) => {
  let result2 = await syncRemoteCatalog();
  return result2.ok ? success(c10, { version: result2.version, applied: result2.applied }) : badRequest(c10, result2.error || "\u540C\u6B65\u5931\u8D25");
});
app9.post("/catalog/import", async (c10) => {
  let raw2;
  try {
    raw2 = await c10.req.text();
  } catch {
    return badRequest(c10, "\u8BF7\u6C42\u4F53\u65E0\u6548");
  }
  try {
    let outer = JSON.parse(raw2);
    outer && typeof outer == "object" && !Array.isArray(outer) && typeof outer.json == "string" && !("schema" in outer) && (raw2 = outer.json);
  } catch {
  }
  let { catalog, error: error48 } = parseCatalogJson(raw2);
  if (!catalog) return badRequest(c10, `\u76EE\u5F55 JSON \u89E3\u6790\u5931\u8D25\uFF1A${error48}`);
  let sigResult = validateCatalogWithPubkey(catalog);
  if (!sigResult.ok) return badRequest(c10, `\u7B7E\u540D\u6821\u9A8C\u5931\u8D25\uFF1A${sigResult.reason}`);
  let result2 = applyCatalog(catalog, { force: !0 });
  return success(c10, {
    version: result2.version,
    applied: result2.applied,
    updated: result2.updated,
    created: result2.created,
    skipped_custom: result2.skipped_custom,
    hidden_removed: result2.hidden_removed,
    errors: result2.errors
  });
});
app9.post("/", async (c10) => {
  let body6 = await c10.req.json();
  if (!body6.name?.trim()) return badRequest(c10, "\u98CE\u683C\u540D\u79F0\u5FC5\u586B");
  if (!body6.prompt?.trim()) return badRequest(c10, "\u63D0\u793A\u8BCD\u7247\u6BB5\u5FC5\u586B");
  let value = generateCustomValue();
  for (let i = 0; i < 5; i++) {
    let [dup] = await db.select().from(schema_exports.stylePresets).where(eq(schema_exports.stylePresets.value, value));
    if (!dup) break;
    value = generateCustomValue();
  }
  let ts2 = now(), res = await db.insert(schema_exports.stylePresets).values({
    name: body6.name.trim(),
    value,
    prompt: body6.prompt.trim(),
    description: body6.description || null,
    sortOrder: Number(body6.sort_order ?? body6.sortOrder ?? 0),
    isSystem: !1,
    isActive: !(body6.is_active === !1 || body6.is_active === 0),
    tags: body6.tags ? JSON.stringify(body6.tags) : "[]",
    heatScore: body6.heat_score ?? null,
    heatLevel: body6.heat_level ?? null,
    heatNote: body6.heat_note ?? null,
    heatSource: body6.heat_source ?? null,
    createdAt: ts2,
    updatedAt: ts2
  }), [row] = await db.select().from(schema_exports.stylePresets).where(eq(schema_exports.stylePresets.id, getInsertId(res)));
  return created(c10, formatRow(row));
});
app9.post("/:id/duplicate", async (c10) => {
  let id = Number(c10.req.param("id")), [row] = await db.select().from(schema_exports.stylePresets).where(eq(schema_exports.stylePresets.id, id));
  if (!row) return notFound(c10, "\u98CE\u683C\u9884\u8BBE\u4E0D\u5B58\u5728");
  let value = generateCustomValue();
  for (let i = 0; i < 5; i++) {
    let [dup] = await db.select().from(schema_exports.stylePresets).where(eq(schema_exports.stylePresets.value, value));
    if (!dup) break;
    value = generateCustomValue();
  }
  let ts2 = now(), res = await db.insert(schema_exports.stylePresets).values({
    name: `${row.name}\uFF08\u526F\u672C\uFF09`,
    value,
    prompt: row.prompt,
    description: row.description,
    sortOrder: (row.sortOrder || 0) + 1,
    isSystem: !1,
    isActive: !0,
    tags: row.tags || "[]",
    heatScore: row.heatScore,
    heatLevel: row.heatLevel,
    heatNote: row.heatNote,
    heatSource: row.heatSource,
    createdAt: ts2,
    updatedAt: ts2
  }), [newRow] = await db.select().from(schema_exports.stylePresets).where(eq(schema_exports.stylePresets.id, getInsertId(res)));
  return created(c10, formatRow(newRow));
});
app9.put("/:id", async (c10) => {
  let id = Number(c10.req.param("id")), body6 = await c10.req.json(), [row] = await db.select().from(schema_exports.stylePresets).where(eq(schema_exports.stylePresets.id, id));
  if (!row) return notFound(c10, "\u98CE\u683C\u9884\u8BBE\u4E0D\u5B58\u5728");
  let updates = { updatedAt: now() };
  if (row.isSystem) {
    if ("is_active" in body6 || "isActive" in body6) {
      let v10 = body6.is_active ?? body6.isActive;
      updates.isActive = !(v10 === !1 || v10 === 0);
    }
  } else {
    if (body6.name !== void 0 && (updates.name = String(body6.name).trim()), body6.prompt !== void 0 && (updates.prompt = String(body6.prompt).trim()), body6.description !== void 0 && (updates.description = body6.description || null), (body6.sort_order !== void 0 || body6.sortOrder !== void 0) && (updates.sortOrder = Number(body6.sort_order ?? body6.sortOrder)), "is_active" in body6 || "isActive" in body6) {
      let v10 = body6.is_active ?? body6.isActive;
      updates.isActive = !(v10 === !1 || v10 === 0);
    }
    body6.tags !== void 0 && (updates.tags = JSON.stringify(body6.tags || [])), body6.heat_score !== void 0 && (updates.heatScore = body6.heat_score), body6.heat_level !== void 0 && (updates.heatLevel = body6.heat_level), body6.heat_note !== void 0 && (updates.heatNote = body6.heat_note), body6.heat_source !== void 0 && (updates.heatSource = body6.heat_source);
  }
  await db.update(schema_exports.stylePresets).set(updates).where(eq(schema_exports.stylePresets.id, id));
  let [updated] = await db.select().from(schema_exports.stylePresets).where(eq(schema_exports.stylePresets.id, id));
  return success(c10, formatRow(updated));
});
app9.delete("/:id", async (c10) => {
  let id = Number(c10.req.param("id")), [row] = await db.select().from(schema_exports.stylePresets).where(eq(schema_exports.stylePresets.id, id));
  return row ? row.isSystem ? conflict(c10, "\u7CFB\u7EDF\u98CE\u683C\u4E0D\u53EF\u5220\u9664\uFF0C\u53EF\u9690\u85CF\uFF08\u5C06 is_active \u8BBE\u4E3A false\uFF09", "system_style") : (await db.delete(schema_exports.stylePresets).where(eq(schema_exports.stylePresets.id, id)), success(c10)) : notFound(c10, "\u98CE\u683C\u9884\u8BBE\u4E0D\u5B58\u5728");
});
var stylePresets_default = app9;

export { app9, formatRow, generateCustomValue, isHttpsUrl, stylePresets_default };
