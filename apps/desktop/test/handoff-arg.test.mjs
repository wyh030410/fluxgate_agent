// A handoff code counts only before "--"; links (after "--") never carry one. Deep links after
// "--" are accepted only as the single argument there.
import test from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const generated = path.resolve("test/.generated/handoff-arg");
async function load(entry, name) {
  fs.mkdirSync(generated, { recursive: true });
  const outfile = path.join(generated, `${name}.mjs`);
  await build({ entryPoints: [entry], bundle: true, platform: "node", format: "esm", outfile, logLevel: "error", external: ["electron"] });
  return import(pathToFileURL(outfile).href);
}

test("handoff code only before --", async () => {
  const { handoffCodeFromArgv } = await load("src/workbench/handoff-arg.ts", "handoff-arg");
  assert.equal(handoffCodeFromArgv(["exe", "--fluxgate-handoff=abc"]), "abc", "start-up command line");
  assert.equal(handoffCodeFromArgv(["exe", "--", "fluxgate://x", "--fluxgate-handoff=abc"]), "", "after -- (start-up)");
  assert.equal(handoffCodeFromArgv(["exe", "--allow-file-access-from-files", "--", "--fluxgate-handoff=abc"]), "", "after -- (second-instance argv)");
  assert.equal(handoffCodeFromArgv(["exe", "--fluxgate-handoff=abc", "--", "fluxgate://x"]), "abc");
  assert.equal(handoffCodeFromArgv(null), "");
});

test("main.ts reads the handoff code through the helper on both paths (start-up and second-instance)", () => {
  const main = fs.readFileSync("src/main.ts", "utf8");
  assert.match(main, /var handoffCode = handoffCodeFromArgv\(process\.argv\);/);
  assert.match(main, /const code = handoffCodeFromArgv\(argv\);/);
  assert.doesNotMatch(main, /startsWith\("--fluxgate-handoff="\)/, "no other parser of the switch");
});

test("deep link: exactly one argument after --, otherwise rejected as a whole", async () => {
  const { extractDeepLinkFromArgv } = await load("src/workbench/deeplink.ts", "deeplink");
  assert.equal(extractDeepLinkFromArgv(["exe", "--", "fluxgate://code/new"]), "fluxgate://code/new");
  assert.equal(extractDeepLinkFromArgv(["exe", "--", "fluxgate://code/new", "--fluxgate-handoff=abc"]), null);
  assert.equal(extractDeepLinkFromArgv(["exe", "--", "fluxgate://a", "fluxgate://b"]), null);
  assert.equal(extractDeepLinkFromArgv(["exe", "fluxgate://code/new"]), null, "no -- separator");
});
