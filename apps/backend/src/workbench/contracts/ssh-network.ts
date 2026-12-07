// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
function validRemoteNetwork(value) {
  return !value || typeof value != "object" || Array.isArray(value) ? !1 : Object.entries(value).every(([key, raw2]) => {
    if (!["httpsProxy", "httpProxy", "noProxy", "caFile"].includes(key)) return !1;
    if (raw2 === null) return !0;
    if (typeof raw2 != "string" || !raw2.length || raw2.length > 2048 || /[\x00-\x1f\x7f]/.test(raw2)) return !1;
    if (key === "caFile") return raw2.startsWith("/") && !raw2.startsWith("//");
    if (key === "noProxy") return /^[a-zA-Z0-9.*:,/ _\-\[\]]+$/.test(raw2);
    try {
      let url2 = new URL(raw2);
      return ["https:", "http:"].includes(url2.protocol) && !url2.username && !url2.password && !url2.search && !url2.hash && url2.pathname === "/";
    } catch {
      return !1;
    }
  });
}

export { validRemoteNetwork };
