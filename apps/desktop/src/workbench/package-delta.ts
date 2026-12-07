// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import * as import_node_fs3 from "node:fs";
import * as import_promises3 from "node:fs/promises";
import * as import_node_crypto5 from "node:crypto";
import * as import_node_zlib from "node:zlib";
function parseBlockMap(data) {
  let buf = typeof data === "string" ? Buffer.from(data) : data;
  if (buf.length >= 2 && buf[0] === 31 && buf[1] === 139) buf = import_node_zlib.default.gunzipSync(buf);
  const raw = JSON.parse(buf.toString("utf8"));
  if (!raw || !Array.isArray(raw.files) || raw.files.length === 0) throw new Error("blockmap: no files");
  for (const f of raw.files) {
    if (!Array.isArray(f.checksums) || !Array.isArray(f.sizes) || f.checksums.length !== f.sizes.length) throw new Error("blockmap: checksums / sizes mismatch");
    if (!Number.isInteger(f.offset) || f.offset < 0 || f.sizes.some((s) => !Number.isInteger(s) || s <= 0)) throw new Error("blockmap: invalid sizes");
  }
  return raw;
}
function mainFile(map) {
  return map.files.find((f) => f.name === "file") ?? map.files[0];
}
function planDelta(oldMap, newMap) {
  const oldFile = mainFile(oldMap);
  const index = /* @__PURE__ */ new Map();
  let at = oldFile.offset;
  oldFile.checksums.forEach((c, i) => {
    const key = `${c}:${oldFile.sizes[i]}`;
    if (!index.has(key)) index.set(key, at);
    at += oldFile.sizes[i];
  });
  const nf = mainFile(newMap);
  const ops = [];
  let pos = nf.offset;
  let copyBytes = 0;
  let downloadBytes = 0;
  nf.checksums.forEach((c, i) => {
    const size = nf.sizes[i];
    const from = index.get(`${c}:${size}`);
    const last = ops[ops.length - 1];
    if (from !== void 0) {
      copyBytes += size;
      if (last?.kind === "copy" && last.from + last.size === from) last.size += size;
      else ops.push({ kind: "copy", from, size });
    } else {
      downloadBytes += size;
      if (last?.kind === "download" && last.start + last.size === pos) last.size += size;
      else ops.push({ kind: "download", start: pos, size });
    }
    pos += size;
  });
  if (nf.offset > 0) {
    ops.unshift({ kind: "download", start: 0, size: nf.offset });
    downloadBytes += nf.offset;
  }
  return { ops, copyBytes, downloadBytes, totalBytes: copyBytes + downloadBytes };
}
function sha256OfFile2(file) {
  return new Promise((resolve4, reject) => {
    const h = import_node_crypto5.default.createHash("sha256");
    import_node_fs3.default.createReadStream(file, { highWaterMark: 1 << 20 }).on("data", (c) => h.update(c)).on("end", () => resolve4(h.digest("hex"))).on("error", reject);
  });
}
var sha256 = (b) => import_node_crypto5.default.createHash("sha256").update(b).digest("hex");
async function applyDelta(opts) {
  const src = await import_promises3.default.open(opts.oldInstaller, "r");
  const dst = await import_promises3.default.open(opts.out, "w");
  let downloaded2 = 0;
  try {
    for (const op of opts.plan.ops) {
      if (op.kind === "copy") {
        let done = 0;
        while (done < op.size) {
          const n = Math.min(4 << 20, op.size - done);
          const buf = Buffer.alloc(n);
          const { bytesRead } = await src.read(buf, 0, n, op.from + done);
          if (bytesRead !== n) throw new Error("old installer shorter than its blockmap");
          await dst.write(buf);
          done += n;
        }
      } else {
        const buf = await opts.fetchRange(opts.url, op.start, op.start + op.size - 1);
        if (buf.length !== op.size) throw new Error(`range ${op.start}+${op.size} returned ${buf.length} bytes`);
        await dst.write(buf);
        downloaded2 += buf.length;
      }
    }
  } finally {
    await src.close();
    await dst.close();
  }
  return downloaded2;
}
async function verified(file, expected) {
  const st = await import_promises3.default.stat(file);
  if (st.size !== expected.size) return `size ${st.size} != ${expected.size}`;
  const h = await sha256OfFile2(file);
  return h === expected.sha256 ? null : `sha256 ${h} != ${expected.sha256}`;
}
async function updateInstaller(o) {
  const log = o.log ?? (() => {
  });
  const part = `${o.out}.part`;
  let reason = o.delta ? null : "no cached previous installer";
  if (o.delta) {
    try {
      const nb = await o.fetchBytes(o.delta.newBlockMap.url);
      if (nb.length !== o.delta.newBlockMap.size || sha256(nb) !== o.delta.newBlockMap.sha256) throw new Error("new blockmap does not match the feed hash");
      const plan = planDelta(parseBlockMap(o.delta.oldBlockMap), parseBlockMap(nb));
      if (plan.totalBytes !== o.full.size) throw new Error(`blockmap covers ${plan.totalBytes} bytes, installer has ${o.full.size}`);
      if (plan.downloadBytes > o.full.size * (o.maxDeltaShare ?? 0.8)) throw new Error(`delta would download ${plan.downloadBytes} of ${o.full.size} bytes`);
      const downloaded2 = await applyDelta({ oldInstaller: o.delta.oldInstaller, plan, url: o.full.url, out: part, fetchRange: o.fetchRange });
      const bad = await verified(part, o.full);
      if (bad) throw new Error(`rebuilt installer failed verification: ${bad}`);
      await import_promises3.default.rename(part, o.out);
      log(`update: delta ok, downloaded ${downloaded2 + nb.length} of ${o.full.size} bytes`);
      return { mode: "delta", downloadedBytes: downloaded2 + nb.length, reason: null };
    } catch (err) {
      reason = err.message;
      log(`update: delta not used (${reason}); downloading the full installer`);
      await import_promises3.default.rm(part, { force: true });
    }
  }
  try {
    await o.downloadFull(o.full.url, part);
    const bad = await verified(part, o.full);
    if (bad) throw new Error(`full installer failed verification: ${bad}`);
    await import_promises3.default.rename(part, o.out);
  } catch (err) {
    await import_promises3.default.rm(part, { force: true });
    throw err;
  }
  return { mode: "full", downloadedBytes: o.full.size, reason };
}

export { applyDelta, mainFile, parseBlockMap, planDelta, sha256, sha256OfFile2, updateInstaller, verified };
