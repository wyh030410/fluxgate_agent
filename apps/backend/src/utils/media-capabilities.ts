// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
function asDict(v10) {
  if (typeof v10 == "string")
    try {
      return asDict(JSON.parse(v10));
    } catch {
      return {};
    }
  return v10 && typeof v10 == "object" && !Array.isArray(v10) ? v10 : {};
}
function cleanStringList(v10) {
  if (!Array.isArray(v10)) return null;
  let out2 = [];
  for (let item of v10) {
    if (typeof item != "string") continue;
    let s = item.trim();
    s && !out2.includes(s) && out2.push(s);
  }
  return out2;
}
function cleanNumberList(v10) {
  if (!Array.isArray(v10)) return null;
  let out2 = [];
  for (let item of v10) {
    let n = typeof item == "number" ? item : Number(item);
    Number.isFinite(n) && n > 0 && !out2.includes(n) && out2.push(n);
  }
  return out2.sort((a, b) => a - b);
}
function positiveInt(v10) {
  let n = typeof v10 == "number" ? v10 : Number(v10);
  return Number.isInteger(n) && n > 0 ? n : null;
}
function pickDefault(list, wanted, fallback) {
  return list.length === 0 ? null : wanted != null && list.includes(wanted) ? wanted : fallback !== void 0 && list.includes(fallback) ? fallback : list[0];
}
function pickCatalogCapabilities(entry2) {
  let src = asDict(entry2), out2 = {};
  for (let key of CATALOG_CAPABILITY_FIELDS)
    src[key] !== void 0 && src[key] !== null && (out2[key] = src[key]);
  return Object.keys(out2).length > 0 ? out2 : void 0;
}
function amount(value) {
  if (typeof value != "number" && !(typeof value == "string" && value.trim())) return;
  let n = Number(value);
  return Number.isFinite(n) && n >= 0 ? n : void 0;
}
function resolveMediaPrice(raw2) {
  let price = asDict(raw2), cny = amount(price.cny);
  if (typeof price.unit != "string" || cny === void 0) return null;
  let matrix = /* @__PURE__ */ Object.create(null);
  for (let [quality, cells] of Object.entries(asDict(price.price_matrix))) {
    let row = /* @__PURE__ */ Object.create(null);
    for (let [resolution, value] of Object.entries(asDict(cells))) {
      let n = amount(value);
      n !== void 0 && (row[resolution.trim().toLowerCase()] = n);
    }
    matrix[quality.trim().toLowerCase()] = row;
  }
  return {
    unit: price.unit,
    cny,
    with_refs_cny: amount(price.with_refs_cny),
    ref_surcharge_cny: amount(price.ref_surcharge_cny),
    ...Object.keys(matrix).length ? { price_matrix: matrix } : {}
  };
}
function resolveImageCapabilities(settingsRaw) {
  let settings = asDict(settingsRaw), caps = asDict(settings.capabilities), price = asDict(settings.price), declaredRatios = cleanStringList(caps.aspect_ratios), aspectRatios = declaredRatios && declaredRatios.length > 0 ? declaredRatios : [...DEFAULT_IMAGE_ASPECT_RATIOS], tiers = (value) => [...new Set((cleanStringList(value) ?? []).map((t2) => t2.toLowerCase()))], resolutions = tiers(caps.resolutions), qualities = tiers(caps.qualities).filter((q10) => q10 !== "auto"), maxCount = Math.min(positiveInt(caps.max_count) ?? 4, 4);
  return {
    aspect_ratios: aspectRatios,
    max_count: maxCount,
    resolutions,
    default_resolution: pickDefault(resolutions, String(caps.default_resolution ?? "").trim().toLowerCase()),
    qualities,
    default_quality: pickDefault(qualities, String(caps.default_quality ?? "").trim().toLowerCase()),
    max_refs: price.max_refs === 0 ? 0 : positiveInt(price.max_refs) ?? 4,
    max_refs_declared: price.max_refs === 0 || positiveInt(price.max_refs) != null
  };
}
function resolveVideoCapabilities(settingsRaw) {
  let settings = asDict(settingsRaw), caps = asDict(settings.capabilities), price = asDict(settings.price), declaredRatios = cleanStringList(caps.aspect_ratios), aspectRatios = declaredRatios && declaredRatios.length > 0 ? declaredRatios : [...DEFAULT_VIDEO_ASPECT_RATIOS], durations = cleanNumberList(caps.durations) ?? [];
  if (durations.length === 0) {
    let min3 = positiveInt(price.min_seconds), max3 = positiveInt(price.max_seconds);
    if (min3 !== null || max3 !== null) {
      let lo2 = min3 ?? VIDEO_DURATION_STEPS[0], hi2 = max3 ?? VIDEO_DURATION_STEPS[VIDEO_DURATION_STEPS.length - 1];
      durations = VIDEO_DURATION_STEPS.filter((d) => d >= lo2 && d <= hi2), min3 !== null && min3 <= hi2 && !durations.includes(min3) && (durations = [min3, ...durations]), max3 !== null && max3 >= lo2 && !durations.includes(max3) && (durations = [...durations, max3]), durations = [...new Set(durations)].sort((a, b) => a - b);
    }
    durations.length === 0 && (durations = [...DEFAULT_VIDEO_DURATIONS]);
  }
  let resolutions = cleanStringList(caps.resolutions) ?? [...DEFAULT_VIDEO_RESOLUTIONS];
  return {
    durations,
    default_duration: pickDefault(durations, positiveInt(price.default_seconds), DEFAULT_VIDEO_DURATION) ?? DEFAULT_VIDEO_DURATION,
    aspect_ratios: aspectRatios,
    resolutions,
    default_resolution: pickDefault(resolutions, caps.default_resolution, DEFAULT_VIDEO_RESOLUTION),
    audio: caps.audio === void 0 || caps.audio === null ? !0 : caps.audio === !0,
    max_refs: positiveInt(price.max_refs) ?? DEFAULT_VIDEO_MAX_REFS,
    reference_images: caps.reference_images === !0,
    last_frame: caps.last_frame === !0
  };
}
function clampToList(value, list, fallback) {
  return list.length === 0 ? null : value != null && list.includes(value) ? value : fallback !== null && list.includes(fallback) ? fallback : list[0];
}
let DEFAULT_IMAGE_ASPECT_RATIOS, DEFAULT_VIDEO_ASPECT_RATIOS, VIDEO_DURATION_STEPS, DEFAULT_VIDEO_DURATIONS, DEFAULT_VIDEO_RESOLUTIONS, DEFAULT_VIDEO_RESOLUTION, DEFAULT_VIDEO_DURATION, DEFAULT_VIDEO_MAX_REFS, CATALOG_CAPABILITY_FIELDS;

    DEFAULT_IMAGE_ASPECT_RATIOS = ["16:9", "9:16", "1:1", "4:3", "3:4"], DEFAULT_VIDEO_ASPECT_RATIOS = ["16:9", "9:16", "1:1", "4:3"], VIDEO_DURATION_STEPS = [3, 4, 5, 6, 8, 10, 12, 15], DEFAULT_VIDEO_DURATIONS = [3, 4, 5, 6, 8, 10], DEFAULT_VIDEO_RESOLUTIONS = ["480p", "720p", "1080p"], DEFAULT_VIDEO_RESOLUTION = "720p", DEFAULT_VIDEO_DURATION = 5, DEFAULT_VIDEO_MAX_REFS = 4;
    CATALOG_CAPABILITY_FIELDS = [
      "aspect_ratios",
      "resolutions",
      "default_resolution",
      "qualities",
      "default_quality",
      "durations",
      "audio",
      "max_count",
      "reference_images",
      "last_frame"
    ];

export { CATALOG_CAPABILITY_FIELDS, DEFAULT_IMAGE_ASPECT_RATIOS, DEFAULT_VIDEO_ASPECT_RATIOS, DEFAULT_VIDEO_DURATION, DEFAULT_VIDEO_DURATIONS, DEFAULT_VIDEO_MAX_REFS, DEFAULT_VIDEO_RESOLUTION, DEFAULT_VIDEO_RESOLUTIONS, VIDEO_DURATION_STEPS, amount, asDict, clampToList, cleanNumberList, cleanStringList, pickCatalogCapabilities, pickDefault, positiveInt, resolveImageCapabilities, resolveMediaPrice, resolveVideoCapabilities };
