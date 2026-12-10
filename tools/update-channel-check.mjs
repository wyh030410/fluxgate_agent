// Packaging gate: a release package must come from a desktop build that declared its update channel
// (FLUXGATE_UPDATE_CHANNEL=enabled or disabled, see apps/desktop/scripts/build.mjs). A build that
// declared nothing would silently ship without (or with an unintended) update channel.
import fs from "node:fs";
import path from "node:path";

export function assertDeclaredUpdateChannel(root) {
  const file = path.join(root, "apps/desktop/dist/update-channel.json");
  let rec = null;
  try { rec = JSON.parse(fs.readFileSync(file, "utf8")); } catch { /* missing or unreadable */ }
  if (!rec || (rec.channel !== "enabled" && rec.channel !== "disabled")) {
    throw new Error(`the desktop build did not declare its update channel (${rec?.channel ?? "no apps/desktop/dist/update-channel.json"}). Rebuild with FLUXGATE_UPDATE_CHANNEL=disabled (no in-app update check) or FLUXGATE_UPDATE_CHANNEL=enabled plus FLUXGATE_UPDATE_SOURCES_JSON and FLUXGATE_UPDATE_PUBLIC_KEYS_JSON: see docs/UPDATES.md`);
  }
  console.log(`update channel: ${rec.channel}${rec.channel === "enabled" ? ` (sources ${rec.sources.join(", ")}; keys ${rec.keyIds.join(", ")})` : ""}`);
  return rec;
}
