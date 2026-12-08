// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { db } from "../db/index";
import { schema_exports } from "../db/schema";
import { resolveMediaAbsPath } from "./quick-media";
import { now } from "../utils/response";

import sharp2 from "sharp";
import { eq } from "drizzle-orm";

/* ---- */
var pollIntervalMs2 = 800;
var watching = /* @__PURE__ */ new Set();
async function imageSize(localPath) {
  let abs = resolveMediaAbsPath(localPath);
  if (!abs) return { width: null, height: null };
  try {
    let meta3 = await sharp2(abs).metadata();
    return { width: meta3.width ?? null, height: meta3.height ?? null };
  } catch {
    return { width: null, height: null };
  }
}
async function settleImageTake(takeId) {
  let [take] = await db.select().from(schema_exports.directorTakes).where(eq(schema_exports.directorTakes.id, takeId));
  if (!take || take.status !== "processing" && take.status !== "pending") return !0;
  if (!take.taskId)
    return await failTake(take, "\u670D\u52A1\u91CD\u542F\uFF0C\u4EFB\u52A1\u4E2D\u65AD"), !0;
  let [task] = await db.select().from(schema_exports.sysTask).where(eq(schema_exports.sysTask.id, take.taskId));
  if (!task)
    return await failTake(take, "\u4EFB\u52A1\u8BB0\u5F55\u4E0D\u5B58\u5728"), !0;
  if (task.status === "completed" && task.localPath) {
    let size2 = await imageSize(task.localPath);
    await db.update(schema_exports.directorTakes).set({
      status: "completed",
      imageUrl: task.localPath,
      width: size2.width,
      height: size2.height,
      updatedAt: now()
    }).where(eq(schema_exports.directorTakes.id, take.id));
    let [shot] = await db.select().from(schema_exports.directorShots).where(eq(schema_exports.directorShots.id, take.shotId));
    return shot && !shot.selectedTakeId && await db.update(schema_exports.directorShots).set({ selectedTakeId: take.id, updatedAt: now() }).where(eq(schema_exports.directorShots.id, take.shotId)), !0;
  }
  return task.status === "failed" || task.status === "completed" ? (await failTake(take, task.errorMsg ?? "\u751F\u6210\u5931\u8D25"), !0) : !1;
}
async function failTake(take, error48) {
  await db.update(schema_exports.directorTakes).set({ status: "failed", error: error48, updatedAt: now() }).where(eq(schema_exports.directorTakes.id, take.id));
}
function watchImageTake(takeId) {
  watching.has(takeId) || (watching.add(takeId), (async () => {
    let deadline = Date.now() + 18e5;
    try {
      for (; Date.now() < deadline; )
        if (await new Promise((r) => setTimeout(r, pollIntervalMs2)), await settleImageTake(takeId)) return;
      let [take] = await db.select().from(schema_exports.directorTakes).where(eq(schema_exports.directorTakes.id, takeId));
      take && (take.status === "processing" || take.status === "pending") && await failTake(take, "\u751F\u6210\u8D85\u65F6");
    } catch (err) {
      console.error("[director-image] watch error:", err);
    } finally {
      watching.delete(takeId);
    }
  })());
}
async function recoverImageTake(takeId) {
  await settleImageTake(takeId) || watchImageTake(takeId);
}

export { failTake, imageSize, pollIntervalMs2, recoverImageTake, settleImageTake, watchImageTake, watching };
