// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import * as fs17 from "fs";
import * as net from "net";
var APP_PORT_FILE = "app-port.json";
var APP_PORT_RANGE = { min: 47760, max: 47799 };
function isValidAppPort(value) {
  return typeof value === "number" && Number.isInteger(value) && value >= 1024 && value <= 65535;
}
function readSavedAppPort(file) {
  try {
    const parsed = JSON.parse(fs17.readFileSync(file, "utf8"));
    return parsed && isValidAppPort(parsed.port) ? parsed.port : null;
  } catch {
    return null;
  }
}
function writeSavedAppPort(file, port) {
  try {
    const tmp = `${file}.tmp`;
    fs17.writeFileSync(tmp, JSON.stringify({ port }), "utf8");
    fs17.renameSync(tmp, file);
    return true;
  } catch {
    return false;
  }
}
function probeLocalPort(port) {
  return new Promise((resolve4) => {
    const srv = net.createServer();
    srv.once("error", () => resolve4(false));
    srv.listen(port, "127.0.0.1", () => {
      const addr = srv.address();
      const bound = addr?.port === port;
      srv.close(() => resolve4(bound));
    });
  });
}
async function chooseAppPort(deps) {
  const range = deps.range ?? APP_PORT_RANGE;
  const saved = readSavedAppPort(deps.file);
  if (saved !== null) {
    if (await safeProbe(deps.probe, saved)) return { port: saved, source: "saved" };
    deps.log?.(`app port: remembered port ${saved} is taken, choosing another`);
  }
  for (let port = range.min; port <= range.max; port++) {
    if (port === saved) continue;
    if (await safeProbe(deps.probe, port)) return remember(deps, port, "range");
  }
  return remember(deps, await deps.random(), "random");
}
async function safeProbe(probe, port) {
  try {
    return await probe(port);
  } catch {
    return false;
  }
}
function remember(deps, port, source) {
  if (!writeSavedAppPort(deps.file, port)) deps.log?.(`app port: could not remember port ${port}`);
  return { port, source };
}

export { APP_PORT_FILE, APP_PORT_RANGE, chooseAppPort, isValidAppPort, probeLocalPort, readSavedAppPort, remember, safeProbe, writeSavedAppPort };
