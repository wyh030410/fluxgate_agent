// A qa build runs only on a data directory of its own, however that is written (security review incident-0409-resume.md,
// section 4), and keeps its crash dumps there. Release builds are as before. Synthetic directories only.
import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { build } from "esbuild";
import { buildKindDefine } from "../../../tools/build-kind.mjs";

const repo = path.resolve(import.meta.dirname, "../../..");
const windows = process.platform === "win32";
fs.mkdirSync(path.join(import.meta.dirname, ".generated"), { recursive: true });
const root = fs.realpathSync.native(fs.mkdtempSync(path.join(import.meta.dirname, ".generated", "qa-")));
test.after(() => fs.rmSync(root, { recursive: true, force: true }));
// A user profile with an installed app and its data, and the place of the test program.
const appData = path.join(root, "user", "AppData", "Roaming"), data = path.join(appData, "FluxgateAgent");
const local = path.join(root, "user", "AppData", "Local"), installed = path.join(local, "Programs", "fluxgate");
const program = path.join(root, "test program"), scratch = path.join(root, "scratch");
for (const d of [path.join(data, "data"), installed, program, scratch]) fs.mkdirSync(d, { recursive: true });
const link = (name, to) => { const at = path.join(scratch, name); fs.symlinkSync(to, at, "junction"); return at; };

const load = async (kind) => {
  const outfile = path.join(root, `${kind}.mjs`);
  await build({ entryPoints: [path.join(repo, "apps/desktop/src/qa-build.ts")], bundle: true, platform: "node", format: "esm", outfile, define: buildKindDefine(kind), logLevel: "error" });
  return (await import(pathToFileURL(outfile).href)).applyQaRules;
};
// Electron, as far as it matters here: starting the crash reporter creates the default directory if no other one is set yet.
const run = (rules, dir, roaming = appData, setPath = () => {}) => {
  const calls = [], env = { LOCALAPPDATA: local, CHROME_CRASHPAD_PIPE_NAME: "parent", ...(dir === undefined ? {} : { FLUXGATE_STUDIO_USER_DATA: dir }) };
  rules({ env, execPath: path.join(program, "Fluxgate.exe"), app: { getPath: () => roaming, setPath: (name, to) => { setPath(name, to); calls.push([name, to]); } }, crashReporter: { start: (o) => { if (!calls.some(([name]) => name === "userData")) fs.mkdirSync(path.join(roaming, "Fluxgate"), { recursive: true }); calls.push(["start", o]); } }, refuse: (why) => calls.push(["refuse", why]) });
  return { calls, env };
};
const qa = await load("qa");

test("a qa build starts on a directory of its own, uses the resolved path and keeps its crash dumps there", () => {
  const own = path.join(scratch, "profile");
  const accepted = { "a new directory": [own, own], "deeper, nothing of it exists": [path.join(own, "a", "b"), path.join(own, "a", "b")], "through a link that leads to another free place": [path.join(link("elsewhere", scratch), "p2"), path.join(scratch, "p2")], "beside the program": [`${program} data`, `${program} data`], "a name that begins like the real one": [path.join(appData, "FluxgateAgent-test"), path.join(appData, "FluxgateAgent-test")] };
  if (windows) Object.assign(accepted, { "forward slashes and ..": [`${scratch.replaceAll("\\", "/")}/x/../profile`, own] });
  for (const [name, [dir, used]] of Object.entries(accepted)) {
    const { calls, env } = run(qa, dir);
    assert.deepEqual(calls, [["userData", used], ["crashDumps", path.join(used, "crashDumps")], ["start", { uploadToServer: false }]], name);
    assert.ok(fs.statSync(used).isDirectory(), name); // Electron takes only a directory that exists
    assert.equal(fs.existsSync(path.join(appData, "Fluxgate")), false, name);
    assert.equal(env.FLUXGATE_STUDIO_USER_DATA, used, name);
    assert.equal(env.CHROME_CRASHPAD_PIPE_NAME, undefined, name);
  }
});

test("a qa build does not start on a directory that cannot be created or set", () => {
  const file = path.join(scratch, "a file");
  fs.writeFileSync(file, "");
  assert.deepEqual(run(qa, file).calls.map((c) => c[0]), ["refuse"]);
  assert.deepEqual(run(qa, path.join(scratch, "p3"), appData, () => { throw new Error("no"); }).calls.map((c) => c[0]), ["refuse"]);
  assert.equal(fs.existsSync(path.join(appData, "Fluxgate")), false);
});

const refused = {
  "not set": undefined, "empty": "", "blank": " ", "relative": "profile",
  "the real data": data, "inside the real data": path.join(data, "data"), "with ..": path.join(scratch, "x") + `${path.sep}..${path.sep}..${path.sep}user${path.sep}AppData${path.sep}Roaming${path.sep}FluxgateAgent`,
  "the folder that holds the real data": appData, "the whole user profile": path.join(root, "user"), "the root of the drive": path.parse(root).root,
  "a link to the real data": link("to-data", data), "a link to a folder above it": path.join(link("to-appdata", appData), "FluxgateAgent"), "a link to nothing yet": link("dangling", path.join(root, "gone")),
  "the program's own folder": program, "inside the program's folder": path.join(program, "data"),
  ...(windows ? {
    "other case": data.toUpperCase(), "the installer's default folder": installed, "the owner's installation": "F:\\fluxgate", "inside the owner's installation": "f:/Fluxgate/data",
    "a share": `\\\\localhost\\${data[0]}$${data.slice(2)}`, "a share with slashes": `//localhost/${data[0]}$/x`, "long-path form": `\\\\?\\${data}`, "long-path form of a free place": `\\\\?\\${scratch}\\p`, "device form": `\\\\.\\${data}`,
    "a dot at the end": `${data}.`, "a space at the end": `${data} `, "a dot at the end of a folder": `${appData}.\\FluxgateAgent`, "a stream": `${data}::$INDEX_ALLOCATION`,
    "without a drive": data.slice(2), "relative to a drive": `${data[0]}:profile`, "a drive that does not exist": ["B", "Q", "Y"].filter((d) => !fs.existsSync(`${d}:\\`)).map((d) => `${d}:\\profile`)[0]
  } : {})
};
for (const [name, dir] of Object.entries(refused)) test(`a qa build refuses: ${name}`, () => {
  const { calls, env } = run(qa, dir);
  assert.deepEqual(calls.map((c) => c[0]), ["refuse"], String(dir));
  assert.equal(env.FLUXGATE_STUDIO_USER_DATA, dir);
});

// In the temporary directory: usually on the system drive, the one that still makes short names (CI does).
const temp = windows ? fs.realpathSync.native(fs.mkdtempSync(path.join(os.tmpdir(), "fluxgate-qa-"))) : root;
test.after(() => fs.rmSync(temp, { recursive: true, force: true }));
const longName = path.join(temp, "FluxgateAgent");
fs.mkdirSync(longName, { recursive: true });
const short = windows ? spawnSync("cmd", ["/d", "/c", `for %I in ("${longName}") do @echo %~sI`], { encoding: "utf8", windowsVerbatimArguments: true }).stdout.trim() : "";
test("a qa build refuses: the short name of the real data", { skip: !/~\d+$/.test(short) && "this drive has no short names" }, () => {
  assert.deepEqual(run(qa, short, temp).calls.map((c) => c[0]), ["refuse"], short);
});

test("other builds do nothing here, whatever the directory", async () => {
  for (const kind of ["release", "development"]) {
    const rules = await load(kind);
    for (const dir of [undefined, data, `${scratch}${path.sep}profile`, "relative"]) {
      const { calls, env } = run(rules, dir);
      assert.deepEqual([calls, env.CHROME_CRASHPAD_PIPE_NAME, env.FLUXGATE_STUDIO_USER_DATA], [[], "parent", dir], `${kind} ${dir}`);
    }
  }
});
