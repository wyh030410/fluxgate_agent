/** Giving files to a page: which files may leave the session's folders, and the file field they go into. */
import fs from "node:fs";
import path from "node:path";
import { isInside } from "../browser/site-policy";
import { AutomationError, HELPERS, PAGE_INFO_SCRIPT } from "./automation";
import { ProjectFileError, resolveProjectFile } from "./project-files";
import { readDeniedBy } from "./read-rules";

export const fileIdentity = (real: any) => { const s = fs.statSync(real, { bigint: true }); return [s.dev, s.ino, s.size, s.mtimeNs].join(":"); };
/**
 * The files behind the paths Claude gave. Only files Claude may read without asking: inside the folders of the session once links are
 * resolved, no secrets of the project, nothing under a "Read" deny rule. `access`: the folders and rules as they are now.
 */
export const checkUploadFiles = (asked: any, cwd: any, access: any) => checkSessionFiles(asked, cwd, access, { verb: "uploaded", none: "Nothing was uploaded." });
export function checkSessionFiles(asked: any, cwd: any, access: any, { verb, none }: { verb: string; none: string }) {
  const roots = [cwd, ...access.directories], seen = new Set(), files = [];
  for (const name of asked) {
    const absolute = path.resolve(cwd, name), root = roots.find((r) => isInside(absolute, r));
    let file;
    try {
      file = root && resolveProjectFile(root, absolute);
    } catch (err) {
      if (err instanceof ProjectFileError && /There is no file/.test(err.message)) throw new ProjectFileError(`There is no file ${name}. ${none}`);
    }
    if (!file) throw new ProjectFileError(`${name} cannot be ${verb}: only files inside the folders of this session, and not .git, .claude, .env, .mcp.json or source maps. ${none}`);
    const rule = readDeniedBy(access.deny, [absolute, file.real], roots);
    if (rule) throw new ProjectFileError(`${name} cannot be ${verb}: the rule ${rule} keeps Claude from reading it. ${none}`);
    if (seen.has(file.real)) continue;
    seen.add(file.real);
    files.push({ real: file.real, absolute, shown: root === cwd ? file.relative : file.real, size: file.size, identity: fileIdentity(file.real) });
  }
  return files;
}

/** The file field an element is, belongs to or holds. */
const FIELD = String.raw`
const fieldOf = (el) => {
  if (isFile(el)) return el;
  const label = el.closest('label');
  if (label && isFile(label.control)) return label.control;
  const inside = [...el.querySelectorAll('input')].filter(isFile);
  return inside.length === 1 ? inside[0] : null;
};`;
const PROBE_SCRIPT = (ref: any, selector: any) => String.raw`(() => {
${HELPERS}${FIELD}
  const r = resolve(${JSON.stringify(ref)}, ${JSON.stringify(selector)});
  if (r.error) return r;
  const el = fieldOf(r.el);
  if (!el) return { error: 'no_field', desc: describe(r.el) };
  return { target: targetOf(el), desc: describe(el), multiple: el.multiple, folder: !!el.webkitdirectory, disabled: el.disabled };
})()`;
const FIELD_SCRIPT = (ref: any, selector: any) => String.raw`(() => {
${HELPERS}${FIELD}
  const r = resolve(${JSON.stringify(ref)}, ${JSON.stringify(selector)});
  return r.error ? null : fieldOf(r.el);
})()`;
const HELD_SCRIPT = (ref: any, selector: any) => String.raw`(() => {
${HELPERS}${FIELD}
  const r = resolve(${JSON.stringify(ref)}, ${JSON.stringify(selector)}), el = r.error ? null : fieldOf(r.el);
  return el ? [...el.files].map((f) => f.name) : null;
})()`;

export async function probeField(a: any, sessionId: any, { ref = null, selector = null }) {
  const page = await a.page(sessionId), context = await a.contextOf(page);
  if (ref && page.snapshotEpoch !== page.navEpoch) throw a.targetError("unknown_ref", ref, selector);
  const r = await a.evalWorld(page, PROBE_SCRIPT(ref, selector));
  if (r?.error === "no_field") throw new AutomationError("not_fillable", `${r.desc} is no file field and holds none; look for it with preview_find "file"`);
  if (r?.error) throw a.targetError(r.error, ref, selector);
  return { ...r, page: context };
}

export async function giveFiles(a: any, sessionId: any, { ref = null, selector = null }, files: any, { expect }: any) {
  const page = await a.page(sessionId);
  await a.assertUnchanged(page, expect);
  const mark = page.console.length, epoch = page.navEpoch, contextId = await a.world(page);
  const found = await page.cdp.send("Runtime.evaluate", { expression: FIELD_SCRIPT(ref, selector), contextId, returnByValue: false }), objectId = found.result?.objectId;
  if (!objectId || found.exceptionDetails) throw new AutomationError("not_found", "the file field is gone, so nothing was uploaded; take a new snapshot and try again");
  try {
    if (page.navEpoch !== expect.navEpoch) throw new AutomationError("navigated", "the page navigated, so nothing was uploaded");
    await page.cdp.send("DOM.setFileInputFiles", { files: files.map((f: any) => f.real), objectId });
  } finally {
    await page.cdp.send("Runtime.releaseObject", { objectId }).catch(() => {});
  }
  await a.settle(page, epoch);
  // Many pages empty the field once they took the files.
  const held = page.navEpoch === epoch ? await a.evalWorld(page, HELD_SCRIPT(ref, selector)).catch(() => null) : null;
  const info = await a.evalMain(page, PAGE_INFO_SCRIPT).catch(() => ({ url: "" }));
  return { url: info.url, held, newConsole: a.consoleSince(page, mark, expect.origin) };
}
