// Small client for the local backend API (the same routes the SPA calls), used by the macOS QA run to
// connect to the mock gateway and to chat. The X-Studio-Token is never printed.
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
    },
    // Quick chat: create a session, send one message, read the SSE stream to the end.
    async quickChat(title, text) {
      const session = await call("POST", "/quick/sessions", { title });
      const r = await fetch(`${base}/api/v1/quick/sessions/${session.id}/chat`, {
        method: "POST",
        headers: headers({ "Content-Type": "application/json", Accept: "text/event-stream" }),
        body: JSON.stringify({ text })
      });
      const sse = await r.text();
      const deltas = [...sse.matchAll(/^event: delta\ndata: (.*)$/gm)].map((m) => m[1]).join("");
      const error = /^event: error/m.test(sse) ? sse.slice(sse.search(/^event: error/m), sse.search(/^event: error/m) + 400) : null;
      return { sessionId: session.id, status: r.status, reply: deltas, error };
    }
  };
}
