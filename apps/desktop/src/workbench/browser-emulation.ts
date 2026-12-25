/**
 * The page size that preview_resize gives a tab ("mobile" also means touch and a phone's user agent). The page keeps
 * it across reloads until it is reset, the user closes it from the bar above the page, or the tools leave the tab.
 */
var EMULATION_LIMITS = { min: 200, max: 4e3 };
var PHONE_AGENT = "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/CHROME_VERSION Mobile Safari/537.36";
/** `undefined`: not valid. `null`: the size of the panel. */
function parseEmulation(v: any) {
  if (v === null) return null;
  if (!v || typeof v !== "object") return void 0;
  const ok = (n: any) => Number.isInteger(n) && n >= EMULATION_LIMITS.min && n <= EMULATION_LIMITS.max;
  return ok(v.width) && ok(v.height) && typeof v.mobile === "boolean" ? { width: v.width, height: v.height, mobile: v.mobile } : void 0;
}
/** Where a page of that size is drawn in the panel: centred, made smaller when it does not fit. */
function fitEmulation(emulation: any, area: any) {
  const scale = Math.min(1, area.width / emulation.width, area.height / emulation.height);
  const width = Math.max(1, Math.min(area.width, Math.round(emulation.width * scale))), height = Math.max(1, Math.min(area.height, Math.round(emulation.height * scale)));
  return { scale, bounds: { x: area.x + Math.floor((area.width - width) / 2), y: area.y, width, height } };
}
async function sendMetrics(wc: any, emulation: any, scale: any) {
  await wc.debugger.sendCommand("Emulation.setDeviceMetricsOverride", { width: emulation.width, height: emulation.height, deviceScaleFactor: 0, mobile: emulation.mobile, scale });
}
async function sendEmulation(wc: any, emulation: any, scale = 1) {
  const send = (method: any, params = {}) => wc.debugger.sendCommand(method, params);
  if (!emulation) {
    await send("Emulation.clearDeviceMetricsOverride");
    await send("Emulation.setTouchEmulationEnabled", { enabled: false });
    await send("Emulation.setUserAgentOverride", { userAgent: "" });
    return;
  }
  await sendMetrics(wc, emulation, scale);
  await send("Emulation.setTouchEmulationEnabled", { enabled: emulation.mobile, maxTouchPoints: emulation.mobile ? 5 : 1 });
  await send("Emulation.setUserAgentOverride", { userAgent: emulation.mobile ? PHONE_AGENT.replace("CHROME_VERSION", process.versions.chrome ?? "138.0.0.0") : "" });
}
async function sendColorScheme(wc: any, scheme: any) {
  await wc.debugger.sendCommand("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: scheme }] });
}

export { EMULATION_LIMITS, fitEmulation, parseEmulation, sendColorScheme, sendEmulation, sendMetrics };
