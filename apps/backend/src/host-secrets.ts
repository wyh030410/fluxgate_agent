// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
function captureHostSecrets(env2 = process.env) {
  for (let name40 of HOST_SECRET_NAMES) {
    let v10 = env2[name40];
    typeof v10 == "string" && v10.length > 0 && captured.set(name40, v10), delete env2[name40];
  }
}
function hostSecret(name40, env2 = process.env) {
  let v10 = env2[name40];
  return typeof v10 == "string" && v10.length > 0 ? v10 : captured.get(name40);
}
let HOST_SECRET_NAMES, captured;

    HOST_SECRET_NAMES = ["FLUXGATE_STUDIO_API_TOKEN", "FLUXGATE_STUDIO_SECRET_KEY", "FLUXGATE_STUDIO_HANDOFF_CODE"], captured = /* @__PURE__ */ new Map();

export { HOST_SECRET_NAMES, captureHostSecrets, captured, hostSecret };
