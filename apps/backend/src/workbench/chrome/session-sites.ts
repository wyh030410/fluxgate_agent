// Sites the user allowed for one session on a card of the Chrome extension. The grant covers opening pages on that site
// ("navigate"); a click or an entry is still asked for each time unless the site is always allowed. In memory only.
const GRANT_MS = 24 * 60 * 60 * 1e3;

export function createSessionSites({ now = Date.now } = {}) {
  const sessions = new Map(), of = (accountId: any, sessionId: any) => {
    const key = `${sessionId}\0${accountId}`;
    return sessions.get(key) ?? (sessions.set(key, { until: new Map(), asked: new Set() }), sessions.get(key));
  };
  return {
    allows: (accountId: any, sessionId: any, site: any) => now() < (sessions.get(`${sessionId}\0${accountId}`)?.until.get(site) ?? 0),
    /** The choices of the next card, at most two, as in the browser pane: the session is offered when a site comes up again. */
    scopes: (accountId: any, sessionId: any, site: any) => sessions.get(`${sessionId}\0${accountId}`)?.asked.has(site) ? ["session", "always"] : ["once", "always"],
    answered(accountId: any, sessionId: any, site: any, scope: any) {
      const s = of(accountId, sessionId);
      s.asked.add(site);
      if (scope === "session") s.until.set(site, now() + GRANT_MS);
    },
    /** The session was archived or deleted. */
    reset(sessionId: any) {
      for (const key of [...sessions.keys()]) if (key.startsWith(`${sessionId}\0`)) sessions.delete(key);
    }
  };
}
