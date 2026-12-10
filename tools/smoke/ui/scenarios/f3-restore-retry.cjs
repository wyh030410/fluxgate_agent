// QA f783566 F3: after a gateway outage the sign-in comes back quickly and without a request storm.
//   setup    A signs in (session stored).                                  run.mjs --gateway-port P
//   outage   gateway down at start for ~25 s: few refresh attempts (backoff 5 s, 15 s, 30 s, ≤60 s);
//            then the gateway is back and focus / online events restore the session within seconds;
//            a burst of focus / online events afterwards sends no further refresh.
//                                                         run.mjs --gateway-port P --gateway-mode api=502
const { gw, gwRequests, status } = require("./lib.cjs");

module.exports = async (ui) => {
  const phase = process.env.FLUXGATE_UI_PHASE || "outage";
  const refreshes = async () => (await gwRequests()).filter((r) => r.path === "/api/v1/desktop/token" && r.detail === "refresh_token").length;
  if (phase === "setup") {
    const { loginFromWelcome } = require("./lib.cjs");
    await loginFromWelcome(ui, "A");
    ui.check("A signed in", (await status(ui)).logged_in === true);
    return;
  }
  const t0 = Date.now();
  await ui.sleep(25000);
  const during = await refreshes();
  const s1 = await status(ui);
  ui.check("during the outage the stored session is restoring, not signed out", s1.restoring === true && s1.logged_in === false, s1);
  ui.check(`a few refresh attempts in ${Math.round((Date.now() - t0) / 1000)} s of outage (no storm)`, during >= 2 && during <= 4, during);
  await gw({ api: "ok" });
  const t1 = Date.now();
  const r0 = await refreshes();
  // Network back / focus events keep coming (the window sends at most one per 5 s; the backend starts
  // an attempt at most every 10 s for them): signed in well before the 60 s retry timer.
  let back = false;
  for (let i = 0; i < 30 && !back; i++) {
    await ui.js(`window.dispatchEvent(new Event(${JSON.stringify(i % 2 ? "focus" : "online")}))`);
    await ui.sleep(500);
    back = await ui.js(`fetch("/api/v1/integration/status", { headers: { "X-Studio-Token": window.studioDesktop?.apiToken || "" } }).then((r) => r.json()).then((b) => (b.data || b).logged_in === true)`);
  }
  ui.check(`signed in again ${((Date.now() - t1) / 1000).toFixed(1)} s after the gateway came back (focus / online, before the 60 s timer)`, back && Date.now() - t1 < 16000);
  ui.check("focus / online during recovery sent at most 2 refreshes", (await refreshes()) - r0 <= 2, (await refreshes()) - r0);
  const before = await refreshes();
  for (let i = 0; i < 10; i++) await ui.js(`window.dispatchEvent(new Event(${JSON.stringify(i % 2 ? "focus" : "online")}))`);
  await ui.sleep(2000);
  const after = await refreshes();
  ui.check("a burst of focus / online events after recovery sends no refresh", after === before, { before, after });
};
