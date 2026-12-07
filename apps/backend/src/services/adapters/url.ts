// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
function joinProviderUrl(baseUrl, requiredPrefix, path107) {
  let normalizedBase = (baseUrl || "").replace(/\/+$/, ""), normalizedPrefix = normalizeSegment(requiredPrefix), normalizedPath = normalizeSegment(path107);
  if (!normalizedBase)
    return `${normalizedPrefix}${normalizedPath}`;
  try {
    let url2 = new URL(normalizedBase), currentPath = url2.pathname.replace(/\/+$/, ""), mergedPrefix = currentPath.endsWith(normalizedPrefix) ? currentPath : `${currentPath}${normalizedPrefix}`;
    return url2.pathname = `${mergedPrefix}${normalizedPath}`.replace(/\/{2,}/g, "/"), url2.toString();
  } catch {
    return `${normalizedBase.endsWith(normalizedPrefix) ? normalizedBase : `${normalizedBase}${normalizedPrefix}`}${normalizedPath}`;
  }
}
function normalizeSegment(segment) {
  return segment ? segment.startsWith("/") ? segment : `/${segment}` : "";
}

export { joinProviderUrl, normalizeSegment };
