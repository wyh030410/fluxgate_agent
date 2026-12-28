// Small client for the local backend API (the same routes the SPA calls), used by the macOS QA run to
// read the sign-in state. The X-Studio-Token is never printed.
export function studioApi(base, token) {
  const headers = (extra = {}) => ({ "X-Studio-Token": token, Origin: base, ...extra });
  async function call(method, p, body) {
    const r = await fetch(`${base}/api/v1${p}`, {
      method,
      headers: headers(body ? { "Content-Type": "application/json" } : {}),
      body: body ? JSON.stringify(body) : undefined
    });
    const text = await r.text();
    let json = null;
    try { json = JSON.parse(text); } catch { /* not JSON */ }
    if (!r.ok) throw new Error(`${method} ${p} -> ${r.status} ${text.slice(0, 300)}`);
    return json?.data !== undefined ? json.data : json;
  }
  return {
    get: (p) => call("GET", p),
    post: (p, b) => call("POST", p, b ?? {}),
    async waitHealthy(ms = 90_000) {
      const end = Date.now() + ms;
      while (Date.now() < end) {
        try { if ((await fetch(`${base}/api/v1/health`)).ok) return true; } catch { /* not up yet */ }
        await new Promise((r) => setTimeout(r, 500));
      }
      throw new Error(`backend ${base} not healthy after ${ms} ms`);
    },
    /** Connect with a personal key, as the key dialog does. */
    async connect(key) {
      const r = await call("POST", "/integration/connect", { key });
      if (!r.ok) throw new Error(`connect: ${r.code}`);
    }
  };
}
