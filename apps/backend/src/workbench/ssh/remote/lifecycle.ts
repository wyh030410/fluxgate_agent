// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { HELPER_VERSION } from "./protocol";

async function runLongTaskCheck(d) {
  let items = [], login = await d.loginWithoutPrompt().catch((err) => ({ ok: !1, reason: err.message }));
  items.push({ id: "login_without_prompt", status: login.ok ? "pass" : "fail", detail: login.reason });
  let before2 = d.hello()?.daemon.nonce ?? null, probe = null;
  try {
    probe = await d.call("probe.start", [{ ms: 10 * 6e4 }]), await d.dropAndReconnect();
    let alive = await d.call("probe.check", [probe.probeId]);
    items.push({ id: "process_survives_disconnect", status: alive.alive ? "pass" : "fail", detail: alive.alive ? null : "probe_gone" });
    let after2 = d.hello()?.daemon.nonce ?? null;
    items.push({ id: "helper_rejoin", status: before2 && after2 === before2 ? "pass" : "fail", detail: after2 === before2 ? null : "helper_restarted" });
  } catch (err) {
    items.push({ id: "process_survives_disconnect", status: "fail", detail: err.message }), items.push({ id: "helper_rejoin", status: "skipped", detail: null });
  } finally {
    probe && await d.call("probe.stop", [probe.probeId]).catch(() => {
    });
  }
  let facts = await d.call("facts").catch(() => null), kup = facts?.killUserProcesses;
  items.push({ id: "kill_user_processes", status: kup === !0 ? "warn" : kup === !1 ? "pass" : "skipped", detail: kup === !0 ? "ask_admin_kill_exclude_users" : null });
  let idle = facts?.stopIdleSessionSec ?? null;
  items.push({ id: "idle_logout", status: idle ? "warn" : "pass", detail: idle ? String(idle) : null }), items.push({ id: "credentials_expire", status: "warn", detail: d.authMode });
  let h = d.hello();
  return items.push({ id: "helper_version", status: h && h.helper === HELPER_VERSION ? "pass" : "warn", detail: h?.helper ?? null }), items;
}
function helperUpgradePlan(hello, expected = { version: HELPER_VERSION, protocol: 2 }) {
  if (hello.helper === expected.version) return { action: "none" };
  let running = hello.sessions.filter((s) => s.state === "running" || s.state === "waiting").length;
  return running === 0 ? { action: "replace_now", from: hello.helper, to: expected.version } : hello.protocol === expected.protocol ? { action: "defer", from: hello.helper, to: expected.version, running } : { action: "ask", from: hello.helper, to: expected.version, running, reason: "protocol_changed" };
}
let UPDATE_MAX_WAIT_MS;

    UPDATE_MAX_WAIT_MS = 4320 * 60 * 1e3;

function appRestartDecision(i) {
  if (i.runningRemoteTasks === 0) return "restart_now";
  const waited = i.waitingSinceMs === null ? 0 : i.nowMs - i.waitingSinceMs;
  if (waited < (i.maxWaitMs ?? UPDATE_MAX_WAIT_MS)) return "wait";
  return i.canRejoinAfterRestart ? "restart_rejoin" : "wait_and_ask";
}

export { appRestartDecision, helperUpgradePlan, runLongTaskCheck, UPDATE_MAX_WAIT_MS };
