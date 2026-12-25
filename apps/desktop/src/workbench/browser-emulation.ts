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
/** The page sizes the user can choose above a page. A phone keeps its shape, a tablet or desktop page fills the panel. */
var USER_SIZES: Record<string, { width: number; height: number; fill: boolean }> = {
  phone: { width: 390, height: 844, fill: false },
  tablet: { width: 820, height: 1180, fill: true },
  desktop: { width: 1280, height: 800, fill: true }
};
/** `undefined`: not valid. `null`: the size of the panel. */
function parseUserSize(v: any) {
  if (v === null) return null;
  return typeof v === "string" && Object.hasOwn(USER_SIZES, v) ? { ...USER_SIZES[v], mobile: v === "phone", preset: v } : void 0;
}
/** A phone in a low panel gets shorter rather than too small to read. */
var LEAST_SCALE = 0.6;
/** The height for a size the user chose: a phone's own as long as there is room, else from the top to the bottom of the panel. */
function userHeight(emulation: any, area: any) {
  const size = USER_SIZES[emulation.preset], wide = Math.min(1, area.width / size.width);
  if (!size.fill && area.height / size.height >= Math.min(LEAST_SCALE, wide)) return size.height;
  const scale = size.fill ? wide : Math.min(LEAST_SCALE, wide);
  return Math.min(EMULATION_LIMITS.max, Math.max(EMULATION_LIMITS.min, Math.floor(area.height / scale)));
}
/** Like the debugger's size, but with Electron's own means: no debugger, no touch, the usual user agent. */
function drawAtSize(wc: any, emulation: any, scale: number) {
  const size = { width: emulation.width, height: emulation.height };
  wc.enableDeviceEmulation({ screenPosition: emulation.mobile ? "mobile" : "desktop", screenSize: size, viewPosition: { x: 0, y: 0 }, deviceScaleFactor: 0, viewSize: size, scale });
}
var ICON_MAX_BYTES = 48 * 1024;
/** The icon of a page as a data URL, loaded with the page's own profile and rules; `null` when there is none to show. */
async function readIcon(ses: any, url: string): Promise<string | null> {
  try {
    if (/^data:image\//i.test(url)) return url.length <= ICON_MAX_BYTES * 1.4 ? url : null;
    if (!/^https?:/i.test(url)) return null;
    const response = await ses.fetch(url, { credentials: "omit", signal: AbortSignal.timeout(8e3) });
    const type = String(response.headers.get("content-type") ?? "").split(";")[0].trim().toLowerCase();
    if (!response.ok || !/^image\/[a-z0-9.+-]+$/.test(type) || !response.body) return null;
    const parts: Buffer[] = [];
    let length = 0;
    for await (const part of response.body) {
      length += part.length;
      if (length > ICON_MAX_BYTES) return null;
      parts.push(Buffer.from(part));
    }
    return length ? `data:${type};base64,${Buffer.concat(parts).toString("base64")}` : null;
  } catch {
    return null;
  }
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

export { EMULATION_LIMITS, ICON_MAX_BYTES, USER_SIZES, drawAtSize, fitEmulation, parseEmulation, parseUserSize, readIcon, sendColorScheme, sendEmulation, sendMetrics, userHeight };
