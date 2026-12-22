// Searches files for an API key in clear: as is, UTF-16, base64, or only its first distinctive part.
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { gunzipSync } from "node:zlib";

export function containsKey(data, key) {
  const forms = [
    Buffer.from(key.slice(3, 17)),
    Buffer.from(key.slice(3, 17), "utf16le"),
    // The three ways base64 can align with the key; whole groups only.
    ...[0, 1, 2].map((skip) => Buffer.from(Buffer.from(key).subarray(skip, skip + 3 * Math.floor((key.length - skip) / 3)).toString("base64")))
  ];
  return forms.some((f) => data.includes(f));
}

/** { files: number of files read, hits: relative paths of those with the key } */
export async function searchKey(dir, key) {
  const hits = [];
  let files = 0;
  for (const e of await readdir(dir, { withFileTypes: true, recursive: true })) {
    if (!e.isFile()) continue;
    files++;
    const file = path.join(e.parentPath, e.name);
    const data = await readFile(file);
    let found = containsKey(data, key);
    if (!found && data[0] === 0x1f && data[1] === 0x8b) try { found = containsKey(gunzipSync(data), key); } catch { /* not a whole gzip file */ }
    if (found) hits.push(path.relative(dir, file));
  }
  return { hits, files };
}
