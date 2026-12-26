// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { WorkbenchError } from "../../errors";
import { frontmatter } from "../../folder-setup/frontmatter";
import { parseItem } from "../../folder-setup/scan";

import crypto10 from "node:crypto";
import fs62 from "node:fs";
import path79 from "node:path";
function refuse(hint, message) {
  return new WorkbenchError("INVALID_COMMAND", message, { hint });
}
function isUncOrDevicePath2(p) {
  return /^[\\/]{2}/.test(p);
}
function isInside2(child, parent) {
  let rel = path79.relative(path79.resolve(parent), path79.resolve(child));
  return rel !== "" && !rel.startsWith("..") && !path79.isAbsolute(rel);
}
function readRegularFileNoFollow(p, maxBytes) {
  let lst = fs62.lstatSync(p);
  if (lst.isSymbolicLink()) throw refuse("plugin_contains_link", `link not allowed: ${path79.basename(p)}`);
  if (!lst.isFile()) throw refuse("plugin_unreadable", `not a regular file: ${path79.basename(p)}`);
  if (lst.size > maxBytes) throw refuse("plugin_too_large", `file too large: ${path79.basename(p)}`);
  let fd2 = fs62.openSync(p, "r");
  try {
    let st2 = fs62.fstatSync(fd2);
    if (!st2.isFile() || st2.ino !== lst.ino || st2.dev !== lst.dev)
      throw refuse("plugin_contains_link", `file changed while reading: ${path79.basename(p)}`);
    if (st2.size > maxBytes) throw refuse("plugin_too_large", `file too large: ${path79.basename(p)}`);
    return fs62.readFileSync(fd2);
  } finally {
    fs62.closeSync(fd2);
  }
}
function snapshotTree(src, dest, limits = DEFAULT_SNAPSHOT_LIMITS) {
  let rootStat = fs62.lstatSync(src);
  if (rootStat.isSymbolicLink()) throw refuse("plugin_contains_link", "plugin source is a link");
  if (!rootStat.isDirectory()) throw refuse("plugin_unreadable", "plugin source is not a directory");
  let hash2 = crypto10.createHash("sha256"), state2 = { files: 0, bytes: 0 };
  fs62.mkdirSync(dest, { recursive: !0 });
  let walk = (dir, out2, rel, depth) => {
    if (depth > limits.maxDepth) throw refuse("plugin_too_large", "plugin directory too deep");
    let names = fs62.readdirSync(dir).sort();
    for (let name40 of names) {
      if (SKIP_NAMES.has(name40)) continue;
      let from = path79.join(dir, name40), to2 = path79.join(out2, name40), relPath = rel ? `${rel}/${name40}` : name40, lst = fs62.lstatSync(from);
      if (lst.isSymbolicLink()) throw refuse("plugin_contains_link", `plugin contains a link: ${relPath}`);
      if (lst.isDirectory()) {
        hash2.update(`D ${relPath}
`), fs62.mkdirSync(to2), walk(from, to2, relPath, depth + 1);
        continue;
      }
      if (!lst.isFile()) throw refuse("plugin_unreadable", `unsupported entry: ${relPath}`);
      if (state2.files += 1, state2.files > limits.maxFiles) throw refuse("plugin_too_large", `plugin has more than ${limits.maxFiles} files`);
      let data = readRegularFileNoFollow(from, limits.maxFileBytes);
      if (state2.bytes += data.length, state2.bytes > limits.maxBytes) throw refuse("plugin_too_large", "plugin is too large");
      hash2.update(`F ${relPath} ${data.length} ${crypto10.createHash("sha256").update(data).digest("hex")}
`), fs62.writeFileSync(to2, data, { flag: "wx" });
    }
  };
  return walk(src, dest, "", 0), { contentHash: hash2.digest("hex"), files: state2.files, bytes: state2.bytes };
}
function copyTreeNoFollow(src, dest, limits) {
  fs62.mkdirSync(dest, { recursive: !0 });
  for (let name40 of fs62.readdirSync(src).sort()) {
    let from = path79.join(src, name40), to2 = path79.join(dest, name40), lst = fs62.lstatSync(from);
    if (lst.isSymbolicLink()) throw refuse("plugin_contains_link", `link not allowed: ${name40}`);
    lst.isDirectory() ? copyTreeNoFollow(from, to2, limits) : lst.isFile() && fs62.writeFileSync(to2, readRegularFileNoFollow(from, limits.maxFileBytes), { flag: "wx" });
  }
}
function engineSafeName(name40) {
  return name40.normalize("NFKC").replace(/[^A-Za-z0-9._-]+/g, "-").replace(/^[^A-Za-z0-9]+/, "").slice(0, 64) || "plugin";
}
/** The files a command, skill or agent names stay in the untouched copy next to the engine's own folder. */
function atPluginFiles(text9) {
  return text9.replaceAll("${CLAUDE_PLUGIN_ROOT}", "${CLAUDE_PLUGIN_ROOT}/../files");
}
function buildEngineDir(filesDir, engineDir, input2, limits = DEFAULT_SNAPSHOT_LIMITS) {
  fs62.mkdirSync(path79.join(engineDir, ".claude-plugin"), { recursive: !0 });
  // `userConfig`: the engine fills in ${user_config.KEY} only for options it knows, and leaves out those marked sensitive.
  let manifest = { name: engineSafeName(input2.name), version: input2.version, ...input2.options?.length ? { userConfig: engineOptions(input2.options) } : {} };
  input2.description && (manifest.description = input2.description.slice(0, 500)), fs62.writeFileSync(path79.join(engineDir, ".claude-plugin", "plugin.json"), JSON.stringify(manifest, null, 2), "utf8");
  for (let s of input2.skills) {
    let from = path79.join(filesDir, ...s.path.split("/"));
    if (!isInside2(from, filesDir)) continue;
    let to2 = path79.join(engineDir, "skills", s.name);
    s.path === "SKILL.md" || s.path.endsWith("/SKILL.md") ? copyTreeNoFollow(path79.dirname(from), to2, limits) : (fs62.mkdirSync(to2, { recursive: !0 }), fs62.writeFileSync(path79.join(to2, "SKILL.md"), readRegularFileNoFollow(from, limits.maxFileBytes), { flag: "wx" }));
    let main = path79.join(to2, "SKILL.md");
    fs62.writeFileSync(main, atPluginFiles(fs62.readFileSync(main, "utf8")));
  }
  for (let a of input2.agents) {
    let from = path79.join(filesDir, ...a.path.split("/"));
    isInside2(from, filesDir) && (fs62.mkdirSync(path79.join(engineDir, "agents"), { recursive: !0 }), fs62.writeFileSync(path79.join(engineDir, "agents", `${a.name}.md`), atPluginFiles(readRegularFileNoFollow(from, limits.maxFileBytes).toString("utf8")), { flag: "wx" }));
  }
  writeStyles(filesDir, engineDir, input2.styles ?? [], limits);
  for (let c10 of input2.commands ?? []) {
    let from = path79.join(filesDir, ...c10.path.split("/")), to2 = `${path79.join(engineDir, "commands", ...c10.name.split(":"))}.md`;
    if (!isInside2(from, filesDir) || !isInside2(to2, path79.join(engineDir, "commands"))) continue;
    let text9 = atPluginFiles(readRegularFileNoFollow(from, limits.maxFileBytes).toString("utf8"));
    fs62.mkdirSync(path79.dirname(to2), { recursive: !0 }), fs62.writeFileSync(to2, text9, { flag: "wx" });
  }
}
const engineOptions = (options) => Object.fromEntries(options.map(({ key, ...o }) => [key, { description: o.title, ...o }]));
/**
 * A style is chosen by the user: `force-for-plugin` would put it in place of that choice. So its head is written again
 * with the three keys a style needs, whatever else (or however) it says.
 */
function writeStyles(filesDir, engineDir, styles, limits = DEFAULT_SNAPSHOT_LIMITS) {
  for (let s of styles) {
    let from = path79.join(filesDir, ...s.path.split("/"));
    if (!isInside2(from, filesDir)) continue;
    let text9 = atPluginFiles(readRegularFileNoFollow(from, limits.maxFileBytes).toString("utf8")), { front, body } = frontmatter(text9.replace(/^\uFEFF/, "")), item = parseItem(text9), keep = /^keep-coding-instructions\s*:\s*(true|false)\s*$/m.exec(front);
    text9 = ["---", `name: ${JSON.stringify(item.name && item.name.length <= 80 ? item.name : s.name)}`, ...item.description ? [`description: ${JSON.stringify(item.description)}`] : [], ...keep ? [keep[0]] : [], "---", "", body.trim(), ""].join("\n");
    fs62.mkdirSync(path79.join(engineDir, "output-styles"), { recursive: !0 }), fs62.writeFileSync(path79.join(engineDir, "output-styles", `${s.name}.md`), text9);
  }
}
function removeManagedDir(dir, root2) {
  if (isInside2(dir, root2))
    try {
      fs62.rmSync(dir, { recursive: !0, force: !0 });
    } catch {
    }
}
let DEFAULT_SNAPSHOT_LIMITS, SKIP_NAMES;

    DEFAULT_SNAPSHOT_LIMITS = {
      maxFiles: 2e3,
      maxBytes: 50 * 1024 * 1024,
      maxFileBytes: 10 * 1024 * 1024,
      maxDepth: 16
    }, SKIP_NAMES = /* @__PURE__ */ new Set([".git"]);

export { DEFAULT_SNAPSHOT_LIMITS, SKIP_NAMES, buildEngineDir, copyTreeNoFollow, engineOptions, engineSafeName, isInside2, isUncOrDevicePath2, readRegularFileNoFollow, refuse, removeManagedDir, snapshotTree, writeStyles };
