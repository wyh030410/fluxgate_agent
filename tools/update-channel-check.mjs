// Packaging gate: a release package must come from a desktop build that declared its update channel
// (FLUXGATE_UPDATE_CHANNEL=enabled or disabled, see apps/desktop/scripts/build.mjs and docs/UPDATES.md).
// The record (apps/desktop/dist/update-channel.json) is checked against the main.js that will be
// packaged: same sha256, and the bundle really contains what the record says (no update source for
// "disabled"; every feedUrl and public key for "enabled").
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const HOW = "Rebuild with FLUXGATE_UPDATE_CHANNEL=disabled (no in-app update check) or FLUXGATE_UPDATE_CHANNEL=enabled plus FLUXGATE_UPDATE_SOURCES_JSON and FLUXGATE_UPDATE_PUBLIC_KEYS_JSON: see docs/UPDATES.md";

export function assertDeclaredUpdateChannel(root) {
  const dist = path.join(root, "apps/desktop/dist");
  let rec = null;
  try { rec = JSON.parse(fs.readFileSync(path.join(dist, "update-channel.json"), "utf8")); } catch { /* missing or unreadable */ }
  if (!rec || (rec.channel !== "enabled" && rec.channel !== "disabled")) {
    throw new Error(`the desktop build did not declare its update channel (${rec?.channel ?? "no apps/desktop/dist/update-channel.json"}). ${HOW}`);
  }
  let main;
  try { main = fs.readFileSync(path.join(dist, "main.js")); } catch { throw new Error("apps/desktop/dist/main.js missing - run npm run build first"); }
  const sha = crypto.createHash("sha256").update(main).digest("hex");
  if (rec.mainSha256 !== sha) throw new Error(`apps/desktop/dist/main.js does not match its update-channel record (rebuilt or modified after the record was written). ${HOW}`);
  const text = main.toString("utf8");
  // esbuild replaces the identifiers (leaving "// <define:…>" comments) only when the channel is enabled.
  const unreplaced = text.includes("typeof __FLUXGATE_UPDATE_SOURCES__") && text.includes("typeof __FLUXGATE_UPDATE_PUBLIC_KEYS__");
  if (rec.channel === "disabled" && !unreplaced) throw new Error("update channel \"disabled\", but main.js has compiled-in update sources or keys");
  if (rec.channel === "enabled") {
    if (unreplaced) throw new Error("update channel \"enabled\", but main.js has no compiled-in update sources");
    for (const u of rec.feedUrls ?? []) if (!text.includes(u)) throw new Error(`update channel "enabled", but main.js does not contain the feed ${u}`);
    for (const k of rec.spkis ?? []) if (!text.includes(k)) throw new Error("update channel \"enabled\", but main.js does not contain every recorded public key");
    if (!rec.feedUrls?.length || !rec.spkis?.length) throw new Error("update channel \"enabled\" record lists no feed or no key");
  }
  console.log(`update channel: ${rec.channel}${rec.channel === "enabled" ? ` (sources ${rec.sources.join(", ")}; keys ${rec.keyIds.join(", ")})` : ""}; main.js ${sha.slice(0, 12)}`);
  return rec;
}
