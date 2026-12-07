// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
var MODEL_FAMILIES = {
  gpt: "GPT",
  muse: "Muse"
}, ABBR_MAX = 16, ILLEGAL_NAME_CHARS = /[\\/:*?"<>|\u0000-\u001f\s]/g;
function lastSegment(model) {
  return String(model || "").trim().split("/").pop() || "";
}
function cut(text9, max3) {
  return Array.from(text9).slice(0, max3).join("");
}
function sanitizeAbbr(text9) {
  return cut(String(text9 || "").replace(ILLEGAL_NAME_CHARS, "").replace(/^\.+|\.+$/g, ""), ABBR_MAX);
}
function modelAbbreviation(model, displayName) {
  let tokens = lastSegment(String(model || "")).toLowerCase().split(/[-_\s]+/).filter(Boolean), family = tokens.length > 0 ? MODEL_FAMILIES[tokens[0]] : void 0;
  if (family) {
    let out2 = family;
    for (let token of tokens.slice(1)) {
      if (token === "image") continue;
      if (token === "video") {
        out2 += "V";
        continue;
      }
      if (/^v?\d+(?:\.\d+)*$/.test(token)) {
        out2 += token.replace(/^v/, "");
        continue;
      }
      let first2 = /[a-z0-9]/.exec(token);
      first2 && (out2 += first2[0].toUpperCase());
    }
    return cut(out2, ABBR_MAX);
  }
  return sanitizeAbbr(String(displayName || "").trim() || lastSegment(String(model || ""))) || "AI";
}
var pad = (n, width = 2) => String(n).padStart(width, "0");
function localDate(createdAt, fallback) {
  let d = createdAt instanceof Date ? createdAt : new Date(createdAt ?? Number.NaN);
  return Number.isNaN(d.getTime()) ? fallback : d;
}
function mediaFileExt(url2, kind) {
  let m = /\.([a-z0-9]{2,5})(?:[?#].*)?$/i.exec(String(url2 || ""));
  return m ? m[1].toLowerCase() : kind === "video" ? "mp4" : "png";
}
function exportFileStem(input2, seq, now5 = /* @__PURE__ */ new Date()) {
  let d = localDate(input2.createdAt, now5);
  return `${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(Math.max(1, Math.floor(seq)), 3)}-${modelAbbreviation(input2.model, input2.displayName)}`;
}
function uniqueFileName(stem, ext, taken) {
  let suffix = ext ? `.${ext.replace(/^\./, "")}` : "", name40 = `${stem}${suffix}`;
  for (let i = 2; taken.has(name40.toLowerCase()) && i < 1e5; i++) name40 = `${stem}-${i}${suffix}`;
  return taken.add(name40.toLowerCase()), name40;
}
function planExportNames(items, taken = /* @__PURE__ */ new Set(), now5 = /* @__PURE__ */ new Date()) {
  return [...items].sort((a, b) => localDate(a.createdAt, now5).getTime() - localDate(b.createdAt, now5).getTime() || a.id - b.id).map((item, i) => ({
    item,
    name: uniqueFileName(exportFileStem(item, i + 1, now5), mediaFileExt(item.url, item.kind), taken)
  }));
}

export { ABBR_MAX, ILLEGAL_NAME_CHARS, MODEL_FAMILIES, cut, exportFileStem, lastSegment, localDate, mediaFileExt, modelAbbreviation, pad, planExportNames, sanitizeAbbr, uniqueFileName };
