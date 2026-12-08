// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { db } from "../db/index";
import { schema_exports } from "../db/schema";
import { now } from "../utils/response";
import { eq } from "drizzle-orm";

var IMAGE_BATCH_CONCURRENCY_KEY = "image_batch_concurrency", DEFAULT_IMAGE_BATCH_CONCURRENCY = 4, MIN_IMAGE_BATCH_CONCURRENCY = 1, MAX_IMAGE_BATCH_CONCURRENCY = 8;
function getImageBatchConcurrency() {
  let row = db.select().from(schema_exports.appSettings).where(eq(schema_exports.appSettings.key, IMAGE_BATCH_CONCURRENCY_KEY)).get(), n = Number(row?.value);
  return Number.isInteger(n) && n >= MIN_IMAGE_BATCH_CONCURRENCY && n <= MAX_IMAGE_BATCH_CONCURRENCY ? n : DEFAULT_IMAGE_BATCH_CONCURRENCY;
}
function setImageBatchConcurrency(v10) {
  let n = Number(v10);
  if (!Number.isInteger(n) || n < MIN_IMAGE_BATCH_CONCURRENCY || n > MAX_IMAGE_BATCH_CONCURRENCY)
    throw new Error(`\u751F\u56FE\u5E76\u53D1\u6570\u987B\u4E3A ${MIN_IMAGE_BATCH_CONCURRENCY}\u2013${MAX_IMAGE_BATCH_CONCURRENCY} \u4E4B\u95F4\u7684\u6574\u6570`);
  return db.insert(schema_exports.appSettings).values({ key: IMAGE_BATCH_CONCURRENCY_KEY, value: String(n), updatedAt: now() }).onConflictDoUpdate({
    target: schema_exports.appSettings.key,
    set: { value: String(n), updatedAt: now() }
  }).run(), n;
}

export { DEFAULT_IMAGE_BATCH_CONCURRENCY, IMAGE_BATCH_CONCURRENCY_KEY, MAX_IMAGE_BATCH_CONCURRENCY, MIN_IMAGE_BATCH_CONCURRENCY, getImageBatchConcurrency, setImageBatchConcurrency };
