// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
var pixels = {
  "1:1": { "1k": "1024x1024", "2k": "1920x1920", "4k": "2880x2880" },
  "16:9": { "1k": "1280x720", "2k": "2560x1440", "4k": "3840x2160" },
  "9:16": { "1k": "720x1280", "2k": "1440x2560", "4k": "2160x3840" },
  "4:3": { "1k": "1152x864", "2k": "2048x1536", "4k": "3264x2448" },
  "3:4": { "1k": "864x1152", "2k": "1536x2048", "4k": "2448x3264" },
  "3:2": { "1k": "1536x1024", "2k": "2304x1536", "4k": "3504x2336" },
  "2:3": { "1k": "1024x1536", "2k": "1536x2304", "4k": "2336x3504" },
  "21:9": { "1k": "1568x672", "2k": "2912x1248", "4k": "3808x1632" }
};
function resolveImagePixelSize(ratio, resolution) {
  return pixels[ratio]?.[resolution.trim().toLowerCase()];
}
function closestImageRatio(size2, ratios) {
  let [w, h] = size2.split("x").map(Number), target = w > 0 && h > 0 ? w / h : 1, distance = (ratio) => {
    let [a, b] = ratio.split(":").map(Number);
    return Math.abs(Math.log(a / b / target));
  };
  return ratios.reduce((best, r) => distance(r) < distance(best) ? r : best);
}
var clamp = (n, min3, max3) => Math.min(max3, Math.max(min3, n));
function normalizeGptImage2Size(raw2) {
  if (!raw2) return "1024x1024";
  let match2 = /^(\d+)x(\d+)$/i.exec(raw2.trim());
  if (!match2) return "auto";
  let w = Number(match2[1]), h = Number(match2[2]);
  if (!Number.isFinite(w) || !Number.isFinite(h) || !w || !h) return "auto";
  let ratio = clamp(w / h, 1 / 3, 3), area = clamp(w * h, 655360, 8294400), width = clamp(Math.round(Math.min(Math.sqrt(area * ratio), 3840 * ratio) / 16), 30, 240), minHeight = Math.ceil(Math.max(width / 3, 2560 / width)), maxHeight = Math.floor(Math.min(width * 3, 32400 / width, 240)), height = clamp(Math.round(width / ratio), minHeight, maxHeight);
  return `${width * 16}x${height * 16}`;
}

export { clamp, closestImageRatio, normalizeGptImage2Size, pixels, resolveImagePixelSize };
