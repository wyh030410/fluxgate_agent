// Cover studio list: finished covers carry art_url / image_url (the names the cover studio reads),
// so their thumbnails show instead of a spinner.
import test from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";
import { mkdir, rm } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

test("GET /episodes/:id returns art_url and image_url for each cover", async () => {
  const generated = path.resolve("test/.generated/covers");
  const output = path.join(generated, "covers.mjs");
  const prior = process.env.SQLITE_PATH;
  let mod;
  try {
    process.env.SQLITE_PATH = ":memory:";
    await mkdir(generated, { recursive: true });
    await build({ entryPoints: ["test/covers-entry.ts"], bundle: true, platform: "node", format: "esm", outfile: output, target: "node20", packages: "external", logLevel: "error" });
    mod = await import(`${pathToFileURL(output).href}?${Date.now()}`);
    const { db, schema_exports: s, coversApp } = mod;
    const ts = new Date().toISOString();
    await db.insert(s.dramas).values({ id: 1, title: "合成剧", createdAt: ts, updatedAt: ts });
    await db.insert(s.episodes).values({ id: 1, dramaId: 1, episodeNumber: 1, title: "第一集", createdAt: ts, updatedAt: ts });
    await db.insert(s.episodeCovers).values({ dramaId: 1, episodeId: 1, status: "completed", artUrl: "static/covers/art.png", imageUrl: "static/covers/final.png", createdAt: ts, updatedAt: ts });
    await db.insert(s.episodeCovers).values({ dramaId: 1, episodeId: 1, status: "failed", createdAt: ts, updatedAt: ts });
    const res = await coversApp.request("/episodes/1");
    assert.equal(res.status, 200);
    const covers = (await res.json()).data.covers;
    const done = covers.find((c) => c.status === "completed");
    assert.equal(done.art_url, "static/covers/art.png");
    assert.equal(done.image_url, "static/covers/final.png");
    assert.equal(done.artUrl, "static/covers/art.png", "camelCase stays for other readers");
    const failed = covers.find((c) => c.status === "failed");
    assert.equal(failed.art_url, null);
  } finally {
    if (prior === undefined) delete process.env.SQLITE_PATH; else process.env.SQLITE_PATH = prior;
    mod?.db?.$client?.close();
    await rm(generated, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
  }
});
