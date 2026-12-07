// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { gunzipSync } from "node:zlib";
function cstr(buf, start, len) {
  let slice2 = buf.subarray(start, start + len), nul = slice2.indexOf(0);
  return slice2.subarray(0, nul < 0 ? slice2.length : nul).toString("utf8");
}
function octal(buf, start, len) {
  let s = cstr(buf, start, len).trim();
  return s ? parseInt(s, 8) : 0;
}
function extractFromTgz(tgz, wanted, maxBytes = 1024 ** 3) {
  let tar;
  try {
    tar = gunzipSync(tgz, { maxOutputLength: maxBytes });
  } catch {
    return null;
  }
  let off = 0, longName = null;
  for (; off + 512 <= tar.length; ) {
    let header5 = tar.subarray(off, off + 512);
    if (header5.every((b) => b === 0)) return null;
    let size2 = octal(header5, 124, 12), type = String.fromCharCode(header5[156] || 48), prefix = cstr(header5, 345, 155), name40 = longName ?? (prefix ? `${prefix}/${cstr(header5, 0, 100)}` : cstr(header5, 0, 100));
    longName = null;
    let dataStart = off + 512, data = tar.subarray(dataStart, dataStart + size2);
    if (off = dataStart + Math.ceil(size2 / 512) * 512, type === "L") {
      longName = cstr(data, 0, data.length);
      continue;
    }
    if (type === "x") {
      let m = /\d+ path=([^\n]*)\n/.exec(data.toString("utf8"));
      m && (longName = m[1]);
      continue;
    }
    if (name40 = name40.replace(/^\.\//, ""), (type === "0" || type === "\0") && name40 === wanted) return Buffer.from(data);
  }
  return null;
}

export { cstr, extractFromTgz, octal };
