// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { nowIso } from "../contracts/common";
import { CU_PERMISSION_STATES, CU_SYSTEM_PERMISSIONS } from "../contracts/computer-use";

function isPermissionState(v10) {
  return typeof v10 == "string" && CU_PERMISSION_STATES.includes(v10);
}
function status(state2, reason, settingsUrl) {
  return { state: state2, reason, settingsUrl };
}
function windowsReason(_reason) {
  return { url: null };
}
function systemStatus(platform2, probe, reported = {}) {
  let perms = {}, supported = !1;
  if (platform2 === "win32")
    if (supported = !0, probe)
      if (probe.available)
        perms.screen_capture = probe.canCapture ? status("granted", null, null) : status("denied", "capture_unavailable", CU_SETTINGS_URLS.win32.privacy), perms.input_control = probe.canInput ? status("granted", null, null) : status("denied", "input_unavailable", null);
      else {
        let { url: url2 } = windowsReason(probe.reason);
        for (let p of CU_SYSTEM_PERMISSIONS) perms[p] = status("denied", probe.reason ?? "helper_unavailable", url2);
      }
    else for (let p of CU_SYSTEM_PERMISSIONS) perms[p] = status("not_determined", null, null);
  else if (platform2 === "darwin")
    for (let p of CU_SYSTEM_PERMISSIONS) {
      let state2 = reported[p] ?? "not_determined";
      perms[p] = status(state2, state2 === "granted" ? null : "macos_permission", CU_SETTINGS_URLS.darwin[p]);
    }
  else
    for (let p of CU_SYSTEM_PERMISSIONS) perms[p] = status("unsupported", "unsupported_platform", null);
  let ready = supported && CU_SYSTEM_PERMISSIONS.every((p) => perms[p].state === "granted");
  return { platform: platform2, supported, checkedAt: probe || platform2 === "darwin" ? nowIso() : null, permissions: perms, ready };
}
let CU_SETTINGS_URLS, CU_ALLOWED_SETTINGS_URLS;


    CU_SETTINGS_URLS = {
      win32: {
        privacy: "ms-settings:privacy"
      },
      darwin: {
        screen_capture: "x-apple.systempreferences:com.apple.preference.security?Privacy_ScreenCapture",
        input_control: "x-apple.systempreferences:com.apple.preference.security?Privacy_Accessibility"
      }
    }, CU_ALLOWED_SETTINGS_URLS = [
      CU_SETTINGS_URLS.win32.privacy,
      CU_SETTINGS_URLS.darwin.screen_capture,
      CU_SETTINGS_URLS.darwin.input_control
    ];

export { CU_ALLOWED_SETTINGS_URLS, CU_SETTINGS_URLS, isPermissionState, status, systemStatus, windowsReason };
