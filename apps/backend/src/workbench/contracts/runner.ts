// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
function engineDirectories(cwd, extra, platform2 = process.platform) {
  let win = platform2 === "win32", key = (dir) => {
    let k2 = win ? dir.replace(/\//g, "\\") : dir;
    for (; k2.length > 1 && /[\\/]$/.test(k2) && !/^[A-Za-z]:\\$/.test(k2); ) k2 = k2.slice(0, -1);
    return win ? k2.toLowerCase() : k2;
  }, seen = /* @__PURE__ */ new Set(), out2 = [];
  for (let dir of [cwd, ...extra]) {
    if (!dir) continue;
    let k2 = key(dir);
    seen.has(k2) || (seen.add(k2), out2.push(dir));
  }
  return out2;
}
let ENGINE_ENV_OVERRIDE_KEYS;

    ENGINE_ENV_OVERRIDE_KEYS = ["MAX_THINKING_TOKENS"];

export { ENGINE_ENV_OVERRIDE_KEYS, engineDirectories };
