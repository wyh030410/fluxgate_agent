// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { isWorkbenchSender } from "./folders";

import * as import_node_child_process8 from "node:child_process";
import * as import_promises11 from "node:fs/promises";
import * as import_node_path20 from "node:path";
var WORKBENCH_OPEN_IN = "studio:workbench:open-in";
var editorIds = ["vscode", "cursor", "zed"];
// What may be handed to its own program: Office files that cannot carry macros. The name is that of the file itself, behind links.
var launchable = /\.(?:docx|xlsx|pptx)$/i;
function validRequest(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const r = value;
  if (typeof r.sessionId !== "string" || !r.sessionId || r.sessionId.length > 256) return false;
  const fields = {
    editors: [],
    open: ["editor", "path"],
    reveal: ["path"],
    launch: ["path"],
    copy: ["path", "format"],
    branch: [],
    "copy-branch": []
  };
  if (typeof r.action !== "string" || !Object.hasOwn(fields, r.action)) return false;
  const action = r.action;
  if (Object.keys(r).some((key) => !["action", "sessionId", ...fields[action]].includes(key))) return false;
  if ("path" in r && (typeof r.path !== "string" || !r.path || r.path.length > 32768)) return false;
  if (r.action === "open" && (typeof r.editor !== "string" || !editorIds.includes(r.editor))) return false;
  return r.action !== "copy" || typeof r.path === "string" && typeof r.format === "string" && ["absolute", "relative", "filename"].includes(r.format);
}
var ActionError = class extends Error {
  code;
  constructor(code) {
    super(code);
    this.code = code;
  }
};
function localAbsolute(value) {
  return typeof value === "string" && import_node_path20.default.isAbsolute(value) && !/[\x00-\x1f\x7f]/.test(value) && !/^(?:\\\\|\/\/)/.test(value) && (process.platform !== "win32" || /^[a-z]:[\\/]/i.test(value));
}
function inside(root, target) {
  const relative2 = import_node_path20.default.relative(root, target);
  return relative2 === "" || !import_node_path20.default.isAbsolute(relative2) && relative2 !== ".." && !relative2.startsWith(`..${import_node_path20.default.sep}`);
}
function safeInput(value) {
  if (!value || /[\x00-\x1f\x7f]/.test(value) || /^(?:\\\\|\/\/)/.test(value)) return false;
  if (value.replace(/\\/g, "/").split("/").some((part) => part === "..")) return false;
  if (process.platform !== "win32") return !/^[a-z]:/i.test(value);
  const tail = value.replace(/^[a-z]:[\\/]/i, "");
  if (/[<>:"|?*]/.test(tail)) return false;
  return !tail.split(/[\\/]/).some((part) => part !== "." && (/[. ]$/.test(part) || /^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(part)));
}
// anyRoot: a full path may also lie in another folder of the session, such as one that was added to it.
async function resolveTarget(session2, input = ".", anyRoot = false) {
  if (!localAbsolute(session2.cwd) || !safeInput(input)) throw new ActionError("FORBIDDEN");
  const cwd = await (0, import_promises11.realpath)(session2.cwd);
  if (!localAbsolute(cwd) || !(await (0, import_promises11.stat)(cwd)).isDirectory()) throw new ActionError("PATH_UNAVAILABLE");
  const roots = await Promise.all(session2.authorizedRoots.map(async (root) => {
    if (!localAbsolute(root)) throw new ActionError("FORBIDDEN");
    const canonical = await (0, import_promises11.realpath)(root);
    if (import_node_path20.default.relative(import_node_path20.default.resolve(root), canonical) !== "") throw new ActionError("FORBIDDEN");
    return canonical;
  }));
  if (!roots.some((root) => localAbsolute(root) && inside(root, cwd))) throw new ActionError("FORBIDDEN");
  const lexical = import_node_path20.default.resolve(cwd, input);
  const allowed = anyRoot && localAbsolute(input) ? [cwd, ...roots] : [cwd];
  if (!allowed.some((root) => inside(root, lexical))) throw new ActionError("FORBIDDEN");
  const absolute = await (0, import_promises11.realpath)(lexical);
  if (!localAbsolute(absolute) || !allowed.some((root) => inside(root, absolute))) throw new ActionError("FORBIDDEN");
  const info = await (0, import_promises11.stat)(absolute);
  if (!info.isFile() && !info.isDirectory()) throw new ActionError("PATH_UNAVAILABLE");
  return { cwd, absolute, lexical, directory: info.isDirectory(), relative: import_node_path20.default.relative(cwd, lexical).split(import_node_path20.default.sep).join("/") || "." };
}
async function resolveCopyTarget(session2, input) {
  if (!localAbsolute(session2.cwd) || !safeInput(input)) throw new ActionError("FORBIDDEN");
  const cwd = import_node_path20.default.resolve(session2.cwd);
  const roots = await Promise.all(session2.authorizedRoots.map(async (root) => {
    if (!localAbsolute(root)) throw new ActionError("FORBIDDEN");
    try {
      const canonical = await (0, import_promises11.realpath)(root);
      if (import_node_path20.default.relative(import_node_path20.default.resolve(root), canonical) !== "") throw new ActionError("FORBIDDEN");
      return canonical;
    } catch (error) {
      if (error instanceof ActionError) throw error;
      throw new ActionError("FORBIDDEN");
    }
  }));
  if (!roots.some((root) => inside(root, cwd))) throw new ActionError("FORBIDDEN");
  const requestedAbsolute = localAbsolute(input);
  const lexical = import_node_path20.default.resolve(cwd, input);
  if (!inside(cwd, lexical) && !(requestedAbsolute && roots.some((root) => inside(root, lexical)))) throw new ActionError("FORBIDDEN");
  let ancestor = lexical;
  while (true) {
    try {
      const canonical = await (0, import_promises11.realpath)(ancestor);
      if (!roots.some((root) => inside(root, canonical))) throw new ActionError("FORBIDDEN");
      break;
    } catch (error) {
      if (error instanceof ActionError) throw error;
      const parent = import_node_path20.default.dirname(ancestor);
      const canAscend = inside(cwd, parent) || requestedAbsolute && roots.some((root) => inside(root, parent));
      if (parent === ancestor || !canAscend) throw new ActionError("PATH_UNAVAILABLE");
      ancestor = parent;
    }
  }
  return { cwd, lexical, relative: import_node_path20.default.relative(cwd, lexical).split(import_node_path20.default.sep).join("/") || "." };
}
async function detectInstalledEditors(options = {}) {
  const platform = options.platform ?? process.platform;
  const env = options.env ?? process.env;
  const isFile = options.isFile ?? (async (filename) => {
    try {
      return (await (0, import_promises11.stat)(filename)).isFile();
    } catch {
      return false;
    }
  });
  const join5 = platform === "win32" ? import_node_path20.default.win32.join : import_node_path20.default.posix.join;
  const candidates = [
    ["vscode", "VS Code", []],
    ["cursor", "Cursor", []],
    ["zed", "Zed", []]
  ];
  if (platform === "win32") {
    for (const base of [env.LOCALAPPDATA && join5(env.LOCALAPPDATA, "Programs"), env.ProgramFiles, env["ProgramFiles(x86)"]].filter(Boolean)) {
      candidates[0][2].push(join5(base, "Microsoft VS Code", "Code.exe"));
      candidates[1][2].push(join5(base, "cursor", "Cursor.exe"));
      candidates[2][2].push(join5(base, "Zed", "Zed.exe"), join5(base, "Zed", "zed.exe"));
    }
    if (env.LOCALAPPDATA) candidates[2][2].push(join5(env.LOCALAPPDATA, "Zed", "zed.exe"));
  } else if (platform === "darwin") {
    for (const base of ["/Applications", env.HOME && join5(env.HOME, "Applications")].filter(Boolean)) {
      candidates[0][2].push(join5(base, "Visual Studio Code.app/Contents/MacOS/Electron"));
      candidates[1][2].push(join5(base, "Cursor.app/Contents/MacOS/Cursor"));
      candidates[2][2].push(join5(base, "Zed.app/Contents/MacOS/zed"));
    }
  } else if (platform === "linux") {
    candidates[0][2].push("/usr/share/code/code", "/usr/bin/code");
    candidates[1][2].push("/opt/Cursor/cursor", "/usr/bin/cursor");
    candidates[2][2].push("/usr/bin/zed", ...env.HOME ? [join5(env.HOME, ".local/bin/zed")] : []);
  }
  const result = [];
  for (const [id, name, paths] of candidates) {
    for (const executable of paths) {
      if ((platform === "win32" ? import_node_path20.default.win32 : import_node_path20.default.posix).isAbsolute(executable) && await isFile(executable)) {
        result.push({ id, name, executable });
        break;
      }
    }
  }
  return result;
}
function launchEditor(executable, args, cwd) {
  return new Promise((resolve4, reject) => {
    const env = { ...process.env };
    delete env.ELECTRON_RUN_AS_NODE;
    const child = (0, import_node_child_process8.spawn)(executable, [...args], { cwd, shell: false, windowsHide: true, detached: true, stdio: "ignore", env });
    child.once("error", reject);
    child.once("spawn", () => {
      child.unref();
      resolve4();
    });
  });
}
function runGit(args) {
  return new Promise((resolve4) => {
    const env = { ...process.env };
    for (const key of Object.keys(env)) if (/^GIT_/i.test(key)) delete env[key];
    (0, import_node_child_process8.execFile)("git", [...args], { windowsHide: true, timeout: 3e3, maxBuffer: 64 * 1024, encoding: "utf8", env }, (error, stdout) => {
      const code = !error ? 0 : typeof error.code === "number" ? error.code : -1;
      resolve4({ code, stdout });
    });
  });
}
async function inspectBranch(session2, cwd, git) {
  const branch = session2.branch ?? "";
  const result = (branchStatus) => ({ branch, branchStatus });
  const repository = await git(["--no-optional-locks", "-C", cwd, "rev-parse", "--show-toplevel"]);
  if (repository.code !== 0) return result(repository.code === -1 ? "git_unavailable" : "not_repository");
  try {
    const root = await (0, import_promises11.realpath)(repository.stdout.trim());
    const authorized = await Promise.all(session2.authorizedRoots.map((allowed) => (0, import_promises11.realpath)(allowed)));
    if (!inside(root, cwd) || !authorized.some((allowed) => inside(allowed, root))) return result("not_repository");
  } catch {
    return result("not_repository");
  }
  if (!branch || branch.length > 1024 || /[\x00-\x1f\x7f]/.test(branch)) return result("no_branch");
  if ((await git(["check-ref-format", `refs/heads/${branch}`])).code !== 0) return result("no_branch");
  const ref = await git(["--no-optional-locks", "-C", cwd, "show-ref", "--verify", "--quiet", `refs/heads/${branch}`]);
  return result(ref.code === 0 ? "available" : ref.code === 1 ? "missing" : ref.code === -1 ? "git_unavailable" : "not_repository");
}
function registerOpenIn(ctx) {
  let disposed = false;
  const senderAllowed = async (event) => {
    try {
      return !disposed && await (ctx.verifySender?.(event) ?? isWorkbenchSender(event, ctx));
    } catch {
      return false;
    }
  };
  ctx.ipcMain.handle(WORKBENCH_OPEN_IN, async (event, ...args) => {
    if (!await senderAllowed(event)) return { ok: false, error: "FORBIDDEN" };
    if (args.length !== 1 || !validRequest(args[0])) return { ok: false, error: "INVALID_ARGUMENT" };
    const request3 = args[0];
    try {
      const account = await ctx.getAccountId();
      if (!account) throw new ActionError("FORBIDDEN");
      const session2 = await ctx.resolveSession(request3.sessionId, account);
      if (!session2 || session2.accountId !== account || session2.sessionId !== request3.sessionId) throw new ActionError("SESSION_UNAVAILABLE");
      if (session2.kind !== "local") throw new ActionError("LOCAL_ONLY");
      const snapshot = JSON.stringify(session2);
      const active = async () => {
        if (!await senderAllowed(event) || await ctx.getAccountId() !== account) throw new ActionError("FORBIDDEN");
        const latest = await ctx.resolveSession(request3.sessionId, account);
        if (!latest || JSON.stringify(latest) !== snapshot) throw new ActionError("FORBIDDEN");
        if (!await senderAllowed(event) || await ctx.getAccountId() !== account) throw new ActionError("FORBIDDEN");
      };
      const anyRoot = request3.action === "launch" || request3.action === "reveal";
      const target = request3.action === "copy" ? await resolveCopyTarget(session2, request3.path) : request3.action === "copy-branch" ? null : await resolveTarget(session2, "path" in request3 ? request3.path : void 0, anyRoot);
      const revalidateTarget = async () => {
        if (request3.action === "copy-branch") return;
        const current2 = request3.action === "copy" ? await resolveCopyTarget(session2, request3.path) : await resolveTarget(session2, "path" in request3 ? request3.path : void 0, anyRoot);
        if (request3.action === "copy") {
          if (current2.cwd !== target.cwd || current2.lexical !== target.lexical) throw new ActionError("FORBIDDEN");
        } else {
          const now = current2, before = target;
          if (now.cwd !== before.cwd || now.absolute !== before.absolute || now.directory !== before.directory) throw new ActionError("FORBIDDEN");
        }
      };
      await active();
      if (request3.action === "editors" || request3.action === "open") {
        const editors = await (ctx.findEditors ?? detectInstalledEditors)();
        await revalidateTarget();
        await active();
        if (request3.action === "editors") return { ok: true, editors: editors.map(({ id, name }) => ({ id, name })) };
        const editor = editors.find((editor2) => editor2.id === request3.editor);
        if (!editor || !localAbsolute(editor.executable) || process.platform === "win32" && !/\.exe$/i.test(editor.executable)) throw new ActionError("EDITOR_NOT_FOUND");
        const file = target;
        try {
          await (ctx.launch ?? launchEditor)(editor.executable, ["--", file.absolute], file.cwd);
        } catch {
          throw new ActionError("OPEN_FAILED");
        }
      } else if (request3.action === "reveal") {
        const file = target;
        try {
          if (file.directory) {
            if (await ctx.shell.openPath(file.absolute)) throw new Error("Open failed");
          } else ctx.shell.showItemInFolder(file.absolute);
        } catch {
          throw new ActionError("OPEN_FAILED");
        }
      } else if (request3.action === "launch") {
        if (target.directory || !launchable.test(target.absolute)) throw new ActionError("TYPE_NOT_ALLOWED");
        await revalidateTarget();
        await active();
        let failed;
        try {
          failed = await ctx.shell.openPath(target.absolute);
        } catch {
          failed = true;
        }
        if (failed) throw new ActionError("OPEN_FAILED");
      } else if (request3.action === "copy") {
        const copied = request3.format === "absolute" ? target.lexical : request3.format === "relative" ? target.relative : import_node_path20.default.basename(target.lexical);
        try {
          ctx.clipboard.writeText(copied);
        } catch {
          throw new ActionError("CLIPBOARD_FAILED");
        }
        return { ok: true, copied };
      } else if (request3.action === "copy-branch") {
        const copied = session2.branch;
        if (!copied || copied.length > 1024 || /[\x00-\x1f\x7f]/.test(copied)) throw new ActionError("PATH_UNAVAILABLE");
        try {
          ctx.clipboard.writeText(copied);
        } catch {
          throw new ActionError("CLIPBOARD_FAILED");
        }
        return { ok: true, copied };
      } else {
        const result = await inspectBranch(session2, (target ?? await resolveTarget(session2)).cwd, ctx.runGit ?? runGit);
        await active();
        return { ok: true, ...result };
      }
      return { ok: true };
    } catch (error) {
      return { ok: false, error: error instanceof ActionError ? error.code : "PATH_UNAVAILABLE" };
    }
  });
  return () => {
    disposed = true;
    ctx.ipcMain.removeHandler(WORKBENCH_OPEN_IN);
  };
}

export { ActionError, WORKBENCH_OPEN_IN, detectInstalledEditors, editorIds, inside, inspectBranch, launchEditor, localAbsolute, registerOpenIn, resolveCopyTarget, resolveTarget, runGit, safeInput, validRequest };
