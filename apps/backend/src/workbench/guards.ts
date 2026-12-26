// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { assessDeletion, isMountedDrive, isProtected } from "./delete-targets";
import { withoutData } from "./shell-read";
import { checkReadBoundary, isUncOrDevicePath } from "./read-boundary";

import fs28 from "node:fs";
import os8 from "node:os";
import path32 from "node:path";
function tokenizeShell(command) {
  let out2 = [], cur = "", has3 = !1, push2 = () => {
    has3 && out2.push({ text: cur, op: !1 }), cur = "", has3 = !1;
  };
  for (let i = 0; i < command.length; i++) {
    let ch2 = command[i];
    if (ch2 === "'") {
      let end = command.indexOf("'", i + 1), stop = end === -1 ? command.length : end;
      cur += command.slice(i + 1, stop), has3 = !0, i = stop;
      continue;
    }
    if (ch2 === '"') {
      let j10 = i + 1;
      for (; j10 < command.length && command[j10] !== '"'; ) {
        if ((command[j10] === "\\" || command[j10] === "`") && j10 + 1 < command.length && command[j10 + 1] === '"') {
          cur += '"', j10 += 2;
          continue;
        }
        cur += command[j10], j10++;
      }
      has3 = !0, i = j10;
      continue;
    }
    if (ch2 === "\\" && i + 1 < command.length && /[\s'"|&;<>()]/.test(command[i + 1])) {
      cur += command[i + 1], has3 = !0, i++;
      continue;
    }
    if (/\s/.test(ch2)) {
      ch2 === `
` ? (push2(), out2.push({ text: ";", op: !0 })) : push2();
      continue;
    }
    if (ch2 === ";" || ch2 === "|" || ch2 === "&" || ch2 === "(" || ch2 === ")") {
      push2();
      let two = command.slice(i, i + 2);
      two === "&&" || two === "||" || two === "&>" || two === "|&" ? (out2.push({ text: two, op: !0 }), i++) : out2.push({ text: ch2, op: !0 });
      continue;
    }
    if (ch2 === ">" || ch2 === "<") {
      /^\d$/.test(cur) ? (cur = "", has3 = !1) : push2();
      let op2 = ch2;
      for (; i + 1 < command.length && (command[i + 1] === ">" || command[i + 1] === "|" || command[i + 1] === "&"); )
        op2 += command[i + 1], i++;
      out2.push({ text: op2, op: !0 });
      continue;
    }
    cur += ch2, has3 = !0;
  }
  return push2(), out2;
}
function segments(tokens) {
  let out2 = [], cur = { words: [], redirects: [] };
  for (let i = 0; i < tokens.length; i++) {
    let t2 = tokens[i];
    if (t2.op && (t2.text.startsWith(">") || t2.text === "&>")) {
      let target = tokens[i + 1];
      (target && !target.op && !t2.text.includes("&") || target && !target.op && t2.text === "&>") && cur.redirects.push(target.text), i++;
      continue;
    }
    if (t2.op && t2.text === "<") {
      i++;
      continue;
    }
    if (t2.op) {
      (cur.words.length || cur.redirects.length) && out2.push(cur), cur = { words: [], redirects: [] };
      continue;
    }
    cur.words.push(t2.text);
  }
  return (cur.words.length || cur.redirects.length) && out2.push(cur), out2;
}
function baseName2(word) {
  let b = (word.replace(/\\/g, "/").split("/").pop() ?? word).toLowerCase().replace(/\.(exe|cmd|bat|com|ps1)$/, "");
  return /^mkfs\./.test(b) ? "mkfs" : /^newfs_/.test(b) ? "newfs" : b;
}
function commandWords(words2) {
  let i = 0;
  for (; i < words2.length; ) {
    let w = words2[i];
    if (/^[A-Za-z_][A-Za-z0-9_]*=/.test(w)) {
      i++;
      continue;
    }
    if (["sudo", "command", "exec", "nohup", "time", "nice", "env", "builtin", "xargs", "&", "call", "start"].includes(w.toLowerCase())) {
      i++;
      continue;
    }
    break;
  }
  return words2.slice(i);
}
function defaultRealpath3(p) {
  try {
    return fs28.realpathSync.native(p);
  } catch {
    return null;
  }
}
function sameOrInside3(child, parent, win) {
  let norm3 = (p) => {
    let s = win ? p.replace(/\//g, "\\").toLowerCase() : p;
    for (; s.length > 1 && /[\\/]$/.test(s) && !/^[a-z]:\\$/i.test(s); ) s = s.slice(0, -1);
    return s;
  }, c10 = norm3(child), r = norm3(parent);
  if (c10 === r) return !0;
  let sep4 = win ? "\\" : "/";
  return c10.startsWith(r.endsWith(sep4) ? r : r + sep4);
}
function resolveReal3(p, ctx) {
  let P2 = ctx.win ? path32.win32 : path32.posix;
  if (isUncOrDevicePath(p, ctx.win)) return P2.resolve(p);
  let cur = P2.resolve(p), rest2 = [];
  for (let i = 0; i < 64; i++) {
    let real2 = ctx.realpath(cur);
    if (real2) return rest2.length ? P2.join(real2, ...rest2.reverse()) : real2;
    let parent = P2.dirname(cur);
    if (parent === cur) break;
    rest2.push(P2.basename(cur)), cur = parent;
  }
  return P2.resolve(p);
}
function shellWordToPath(word, ctx) {
  let w = word.trim();
  if (!w || w.startsWith("-") && !w.startsWith("-Path:") || /^[a-z][a-z0-9+.-]*:\/\//i.test(w) || /^(\/dev\/(null|stdout|stderr|tty)|nul|con|\$null)$/i.test(w) || (w = w.replace(/^(\$HOME|\$\{HOME\}|%USERPROFILE%|\$env:USERPROFILE|\$env:HOME)(?=$|[\\/])/i, ctx.home), (w === "~" || w.startsWith("~/") || w.startsWith("~\\")) && (w = ctx.home + w.slice(1)), /[$%`]/.test(w))) return null;
  let P2 = ctx.win ? path32.win32 : path32.posix;
  if (ctx.win) {
    let gitBashDrive = /^\/([a-zA-Z])(\/.*)?$/.exec(w);
    if (gitBashDrive) return P2.resolve(`${gitBashDrive[1].toUpperCase()}:\\${(gitBashDrive[2] ?? "").replace(/\//g, "\\")}`);
    if (/^\/tmp(\/|$)/.test(w)) return null;
    if (w.startsWith("/")) return P2.resolve(`C:\\Program Files\\Git${w.replace(/\//g, "\\")}`);
    if (/^[a-zA-Z]:/.test(w) || w.startsWith("\\\\")) return P2.resolve(w);
  } else if (w.startsWith("/"))
    return P2.resolve(w);
  return /(^|[\\/])\.\.([\\/]|$)/.test(w) ? P2.resolve(ctx.cwd, w) : null;
}
function isOutside(abs, ctx) {
  let real2 = resolveReal3(abs, ctx);
  for (let s of ctx.scratch) if (sameOrInside3(real2, s, ctx.win) || sameOrInside3(abs, s, ctx.win)) return !1;
  for (let r of ctx.roots) if (sameOrInside3(real2, r, ctx.win)) return !1;
  return !0;
}
function isCriticalTarget(abs, ctx) {
  let P2 = ctx.win ? path32.win32 : path32.posix, p = P2.resolve(abs), root2 = P2.parse(p).root;
  if (p === root2 || p.replace(/[\\/]+$/, "") === root2.replace(/[\\/]+$/, "") || sameOrInside3(ctx.home, p, ctx.win)) return !0;
  if (ctx.win) {
    let lower = p.toLowerCase();
    if (/^[a-z]:\\(windows|program files|program files \(x86\)|programdata|users)(\\)?$/.test(lower) || /^[a-z]:\\windows\\/.test(lower)) return !0;
  } else {
    // On macOS /etc, /var and /tmp are links into /private.
    let real2 = p.replace(/^\/private(?=\/(?:etc|var|tmp)(?:\/|$))/i, ""), levels = real2.split("/").filter(Boolean).length;
    if (/^\/(bin|boot|dev|etc|lib(x?32|64)?|proc|sbin|sys|system)(\/|$)/i.test(real2) && !/^\/dev\/shm\/./.test(real2) || isMountedDrive(p, ctx.home)) return !0;
    // What lies deeper is content: /var/www/html, /usr/local/go, /opt/x, /Applications/X.app.
    if (levels <= 2 && /^\/(usr|var|library)(\/|$)/i.test(real2) || /^\/(private|opt|root|home|applications(\/utilities)?)$/i.test(real2)) return !0;
  }
  return !1;
}
/** The folders that must not go, for this session: its own folder and temporary files may lie in one. */
function guarded(ctx) {
  return { win: ctx.win, home: ctx.home, roots: ctx.roots ?? [], scratch: ctx.scratch ?? [], isCritical: (p) => isCriticalTarget(p, ctx), isInside: (child, parent) => sameOrInside3(child, parent, ctx.win) };
}
function flagSet(args) {
  let s = /* @__PURE__ */ new Set();
  for (let a of args)
    if (/^--[a-z]/i.test(a)) s.add(a.toLowerCase().split("=")[0]);
    else if (/^-[a-z]+$/i.test(a)) {
      if (s.add(a.toLowerCase()), a.length <= 4) for (let c10 of a.slice(1)) s.add(`-${c10}`);
    } else /^\/[a-z?]$/i.test(a) && s.add(a.toLowerCase());
  return s;
}
function hasPsParam(flags, full, minLen = 2) {
  for (let f of flags) if (f.length >= minLen && f.length <= full.length && full.startsWith(f)) return !0;
  return !1;
}
function isRecursive(flags) {
  return flags.has("-r") || flags.has("-R") || flags.has("--recursive") || flags.has("/s") || hasPsParam(flags, "-recurse");
}
function lowerArgs(args) {
  return args.map((a) => a.toLowerCase());
}
/**
 * Tools that format, repartition or overwrite a disk, by what they are told to do: listing, help and work on an image file
 * are none of it. A device the text does not tell counts as one; "$X" is told only later (delete-targets.ts).
 */
function judgeDisk(cmd, args) {
  let words2 = args.map((a) => a.toLowerCase()), plain = words2.filter((a) => !/^[-/][a-z?]/.test(a) || /^\/dev\//.test(a)), has3 = (re) => words2.some((a) => re.test(a)), device = args.some((a) => DISK_DEVICE.test(a) || a.includes("\0")), later = args.some((a) => /[$`]/.test(a)), image = pathLike(args);
  let wipes = { level: 2, reason: "Disk partitioning or formatting tool" }, raw2 = { level: 2, reason: "Writes raw data to a disk device" }, none = { level: 0, reason: "" };
  // On a device: the disk goes. On a file: an image is made.
  let on = (does) => !does ? none : device ? wipes : later || image ? { level: 1, reason: wipes.reason } : none;
  switch (cmd) {
    case "format":
      return args.some((a) => /^([a-z]:[\\/]?$|[\\/]{2}[?.][\\/])/i.test(a)) ? { level: 2, reason: "Formats a drive" } : none;
    case "format-volume":
      return { level: 2, reason: "Formats a drive" };
    case "wmic":
      return words2.includes("call") && words2[words2.indexOf("call") + 1] === "format" ? { level: 2, reason: "Formats a drive" } : null;
    case "clear-disk":
    case "initialize-disk":
    case "remove-partition":
    case "reset-physicaldisk":
      return wipes;
    case "diskpart":
      return has3(/^\/\?$/) ? none : wipes;
    case "diskutil": {
      let [verb = "", more = ""] = plain.filter((a) => a !== "quiet");
      return /^(erase|partition|reformat|zero|random|secureerase)/.test(verb) || verb === "apfs" && /^(delete|erase)/.test(more) ? wipes : none;
    }
    case "asr":
      return has3(/^--?erase$/) ? wipes : null;
    case "gpt":
      return on(plain.some((a) => /^(destroy|create|remove|recover|migrate)$/.test(a)));
    case "nvme":
      return on(/^(format|sanitize|write-zeroes|write-uncor|delete-ns)$/.test(plain[0] ?? ""));
    case "cryptsetup":
      return on(plain.some((a) => /^(luksformat|erase|lukserase|reencrypt)$/.test(a)));
    case "hdparm":
      return on(has3(/^--(security-erase|trim-sector|make-bad)/));
    case "mdadm":
      return on(has3(/^--zero-superblock$/));
    case "mkfs":
    case "mke2fs":
    case "mkntfs":
    case "mkdosfs":
    case "newfs":
    case "mkswap":
    case "pvcreate":
    case "blkdiscard":
      return on(!has3(/^(--help|--version|-v|-h)$/) || device && !has3(/^--(help|version)$/));
    case "fdisk":
    case "gdisk":
    case "cfdisk":
      return on(!has3(/^(-l|-lu|-x|-s|--list|--list-details|--getsz|--help|--version|-h)$/));
    case "sfdisk":
      return on(!has3(/^(-l|-d|-j|-s|-v|-f?l|-t|--list|--list-free|--dump|--json|--show-\w+|--verify|--help|--version|--list-types)$/) || has3(/^--delete$/));
    case "parted": {
      let ops = plain.filter((a) => !/^(\/|\.|\0)/.test(a));
      return on(!has3(/^(-l|--list|--help|--version|-h|-v)$/) && !(ops.some((a) => /^(print|unit|align-check|help)$/.test(a)) && !ops.some((a) => /^(mk\w+|rm|resize\w*|rescue|set|name|toggle|move|disk_\w+)$/.test(a))));
    }
    case "sgdisk":
      return on(!args.every((a) => /^(-[pPiLvVEFfDA]\d*|--(print|info|verify|version|help|list-types|end-of-largest|first-\w+|backup)(=.*)?|-b.*|\d+)$/.test(a) || !a.startsWith("-")) || !args.some((a) => a.startsWith("-")));
    case "wipefs":
      return on(has3(/^(-\w*[ao]\w*|--all|--offset)/));
    case "dd": {
      let to = args.filter((a) => /^of=/i.test(a)).map((a) => a.slice(3));
      return to.some((a) => DISK_DEVICE.test(a) || a.includes("\0")) ? to.every((a) => !DISK_DEVICE.test(a)) ? { level: 1, reason: "Raw write with dd" } : raw2 : to.some((a) => !/^\/dev\//.test(a)) ? { level: 1, reason: "Raw write with dd" } : none;
    }
    case "tee":
      return args.some((a) => DISK_DEVICE.test(a)) ? raw2 : null;
    case "cp":
    case "mv":
      return DISK_DEVICE.test(args.filter((a) => !a.startsWith("-")).at(-1) ?? "") && args.length > 1 ? raw2 : null;
    case "shred":
    case "sdelete":
    case "sdelete64":
    case "wipe":
      return args.some((a) => DISK_DEVICE.test(a)) ? { level: 2, reason: "Overwrites a disk device" } : null;
  }
  return null;
}
/** Whether a file or a device is named at all. */
function pathLike(args) {
  return args.some((a) => !a.startsWith("-") && !/^\d+$/.test(a));
}
function judgeCommand(words2, ctx) {
  let cw2 = commandWords(words2);
  if (cw2.length === 0) return { level: 0, reason: "" };
  let cmd = baseName2(cw2[0]), args = cw2.slice(1), flags = flagSet(args), la2 = lowerArgs(args), cmdStyle = CMD_STYLE_COMMANDS.has(cmd), pathArgs = args.filter((a) => !a.startsWith("-") && !(cmdStyle && /^\/{1,2}[a-z?]+(:.*)?$/i.test(a))), targets = pathArgs.map((a) => shellWordToPath(a, ctx) ?? (a === "/" || a === "/*" ? "/" : null)).filter((p) => p !== null), critical = () => targets.some((t2) => isProtected(t2, guarded(ctx))) || pathArgs.some((a) => /^(\/\*?|[a-z]:[\\/]?\*?|~[\\/]?\*?|\*)$/i.test(a) && a !== "*"), disk = judgeDisk(cmd, args);
  if (disk) return disk;
  switch (cmd) {
    case "rm": {
      let recursive = isRecursive(flags);
      return la2.includes("--no-preserve-root") ? { level: 2, reason: "Recursive delete with --no-preserve-root" } : recursive && critical() ? { level: 2, reason: "Recursive delete of a drive root, the home folder or a system folder" } : recursive ? { level: 1, reason: "Recursive delete" } : flags.has("-f") && pathArgs.some((a) => /[*?]/.test(a)) ? { level: 1, reason: "Forced delete with a wildcard" } : { level: 0, reason: "" };
    }
    case "rmdir":
    case "rd":
    case "del":
    case "erase": {
      let recursive = isRecursive(flags);
      return recursive && critical() ? { level: 2, reason: "Recursive delete of a drive root, the home folder or a system folder" } : recursive ? { level: 1, reason: "Recursive delete" } : (cmd === "del" || cmd === "erase") && (flags.has("/q") || flags.has("/f")) && pathArgs.some((a) => /[*?]/.test(a)) ? { level: 1, reason: "Forced delete with a wildcard" } : { level: 0, reason: "" };
    }
    case "remove-item":
    case "ri": {
      let recursive = isRecursive(flags);
      return recursive && critical() ? { level: 2, reason: "Recursive delete of a drive root, the home folder or a system folder" } : recursive ? { level: 1, reason: "Recursive delete" } : { level: 0, reason: "" };
    }
    case "find":
      return la2.includes("-delete") || la2.includes("-exec") && la2.some((a) => a === "rm" || a.endsWith("/rm")) ? { level: 1, reason: "find that deletes files" } : { level: 0, reason: "" };
    case "git": {
      let sub = la2.find((a) => !a.startsWith("-")) ?? "";
      return sub === "push" && (flags.has("-f") || flags.has("--force") || flags.has("--force-with-lease") || flags.has("--delete") || la2.some((a) => /^\+/.test(a) || /^:/.test(a) || /^--mirror$/.test(a))) ? { level: 1, reason: "Force push or remote branch delete" } : sub === "reset" && flags.has("--hard") ? { level: 1, reason: "git reset --hard discards changes" } : sub === "clean" && [...flags].some((f) => f === "-f" || f === "--force") ? { level: 1, reason: "git clean deletes untracked files" } : (sub === "checkout" || sub === "restore" && (!args.some((a) => a === "--staged" || a === "-S") || args.some((a) => a === "--worktree" || a === "-W"))) && (la2.includes("--") || la2.includes(".")) && !flags.has("-b") ? { level: 1, reason: "Discards uncommitted changes" } : sub === "branch" && (flags.has("-D") || flags.has("-d") && flags.has("-f")) ? { level: 1, reason: "Force-deletes a branch" } : sub === "stash" && la2.some((a) => a === "drop" || a === "clear") ? { level: 1, reason: "Deletes stashed changes" } : ["filter-branch", "filter-repo", "update-ref", "reflog"].includes(sub) && (sub !== "reflog" || la2.includes("expire") || la2.includes("delete")) ? { level: 1, reason: "Rewrites git history or refs" } : { level: 0, reason: "" };
    }
    case "bcdedit":
    case "bootrec":
      return { level: 2, reason: "Changes the boot configuration" };
    case "vssadmin":
    case "wbadmin":
      return la2.includes("delete") ? { level: 2, reason: "Deletes shadow copies or backups" } : { level: 1, reason: "Backup / shadow copy administration" };
    case "cipher":
      return la2.some((a) => a.startsWith("/w")) ? { level: 2, reason: "Wipes free disk space" } : { level: 0, reason: "" };
    case "shred":
    case "sdelete":
    case "sdelete64":
    case "wipe":
      if (cmd !== "shred" && (flags.has("-s") || flags.has("-r")) && critical()) return { level: 2, reason: "Recursive delete of a drive root, the home folder or a system folder" };
      return { level: 1, reason: "Securely erases files" };
    case "reg":
      return la2[0] === "delete" || la2[0] === "add" || la2[0] === "import" || la2[0] === "restore" ? { level: la2.some((a) => a.startsWith("hklm")) && la2[0] === "delete" ? 2 : 1, reason: "Changes the Windows registry" } : { level: 0, reason: "" };
    case "set-itemproperty":
    case "sp":
    case "new-itemproperty":
    case "remove-itemproperty":
    case "rp":
      return la2.some((a) => /^(hklm|hkcu|registry::)/.test(a)) ? { level: 1, reason: "Changes the Windows registry" } : { level: 0, reason: "" };
    case "shutdown":
    case "restart-computer":
    case "stop-computer":
    case "logoff":
    case "reboot":
    case "halt":
    case "poweroff":
      return { level: 1, reason: "Shuts down or restarts the computer" };
    case "taskkill":
      return flags.has("/im") || la2.includes("/im") ? { level: 1, reason: "Kills processes by name" } : { level: 0, reason: "" };
    case "stop-process":
    case "spps":
      return la2.some((a) => a === "-name" || a.startsWith("-n")) ? { level: 1, reason: "Kills processes by name" } : { level: 0, reason: "" };
    case "killall":
    case "pkill":
      return { level: 1, reason: "Kills processes by name" };
    case "kill":
      return la2.includes("-1") || la2.includes("-9") && la2.includes("-1") ? { level: 2, reason: "Kills every process" } : { level: 0, reason: "" };
    case "chmod":
    case "chown":
    case "icacls":
    case "takeown":
    case "attrib":
      return flags.has("-r") || flags.has("--recursive") || flags.has("/t") || flags.has("/s") || la2.includes("/r") ? { level: critical() ? 2 : 1, reason: "Recursive permission / ownership change" } : { level: 0, reason: "" };
    case "set-executionpolicy":
    case "setx":
    case "netsh":
    case "new-netfirewallrule":
    case "sc":
    case "schtasks":
    case "register-scheduledtask":
      return cmd === "sc" && !["delete", "create", "config", "stop"].includes(la2[0] ?? "") ? { level: 0, reason: "" } : cmd === "schtasks" && !la2.some((a) => a === "/create" || a === "/delete" || a === "/change") ? { level: 0, reason: "" } : { level: 1, reason: "Changes system configuration" };
    case "npm":
    case "pnpm":
    case "yarn":
      return la2[0] === "publish" || la2[0] === "unpublish" ? { level: 1, reason: "Publishes a package" } : { level: 0, reason: "" };
    case "docker":
      return (la2[0] === "system" || la2[0] === "volume" || la2[0] === "image" || la2[0] === "container") && la2[1] === "prune" ? { level: 1, reason: "Deletes Docker data" } : { level: 0, reason: "" };
    case "invoke-expression":
    case "iex":
      return { level: 1, reason: "Runs dynamically built code" };
    default:
      return { level: 0, reason: "" };
  }
}
function writeTargets(cmd, args) {
  let out2 = [], positional = [];
  // The first word of sed is what it does, unless that is given with -e or -f.
  let script = cmd === "sed" && !args.some((a) => /^(-\w*[ef]$|--(expression|file))/.test(a));
  for (let i = 0; i < args.length; i++) {
    if (cmd === "sed" && /^(-\w*[ef]|--expression|--file)$/.test(args[i])) {
      i++;
      continue;
    }
    let a = args[i], named = /^-(destination|path|literalpath|filepath|outfile)(?:[:=](.*))?$/i.exec(a);
    if (named) {
      let value = named[2] ?? args[i + 1];
      named[2] === void 0 && i++;
      let param2 = named[1].toLowerCase(), writes = param2 === "destination" || param2 === "outfile" || !COPY_LIKE.has(cmd);
      value && writes && out2.push(value);
      continue;
    }
    if (/^of=/i.test(a)) {
      out2.push(a.slice(3));
      continue;
    }
    a.startsWith("-") || CMD_STYLE_COMMANDS.has(cmd) && /^\/{1,2}[a-z?]+(:.*)?$/i.test(a) || positional.push(a);
  }
  script && positional.shift();
  return COPY_LIKE.has(cmd) ? positional.length >= 2 && out2.push(positional.at(-1)) : cmd === "mklink" ? positional[0] && out2.push(positional[0]) : out2.push(...positional), out2;
}
/**
 * PowerShell writes the same commands in more ways than the POSIX reading below understands: a backtick escapes,
 * a backslash does not, and script blocks hold commands. This form is judged in addition to the text as written.
 */
function powershellForm(command) {
  return command.replace(/`\r?\n/g, " ").replace(/`(.)/g, "$1").replace(/\\(?=["'\s;|&<>()]|$)/g, "/").replace(/\$\{([^}]*)\}/g, "$$$1").replace(/[{}]/g, " ; ");
}
/** Without what stands in quotes: code for another program, or plain text. */
function withoutTexts(command) {
  return command.replace(/"(?:[^"`]|`[^]|"")*"|'[^']*'/g, '""');
}
function analyzePowerShell(command, ctx, depth = 0) {
  let raw2 = analyzeShell(command, ctx, depth), plain = powershellForm(command), f = analyzeShell(plain, ctx, depth), extra = [
    [/\[(system\.)?io\.(directory|file)\]\s*::\s*["']?(delete|move|copy|replace|create|open(?!text)|append|write|set|encrypt)/i.test(plain) || /\.delete\s*\(/i.test(withoutTexts(plain)), "Changes files through .NET"],
    [/(^|[;|&(]|\s)&\s*\(|\[scriptblock\]\s*::\s*create|\binvokescript\s*\(/i.test(plain), "Runs dynamically built code"],
    [/\b(start-process|saps|start)\b[^;\n]*-verb\s+["']?runas/i.test(plain), "Starts a program as administrator"]
  ].filter(([hit]) => hit).map(([, reason]) => reason);
  return {
    level: Math.max(raw2.level, f.level, extra.length ? 1 : 0),
    reasons: [.../* @__PURE__ */ new Set([...f.level >= raw2.level ? [...f.reasons, ...raw2.reasons] : [...raw2.reasons, ...f.reasons], ...extra])],
    outside: [.../* @__PURE__ */ new Set([...raw2.outside, ...f.outside])]
  };
}
/** -EncodedCommand in the short forms PowerShell accepts (-e, -ec, -enc, ...), and -Command (-c, -com, ...). */
function isEncodedFlag(word) {
  let w = word.toLowerCase().replace(/^[/\u2013\u2014]/, "-");
  return w === "-ec" || w.length > 1 && "-encodedcommand".startsWith(w);
}
function isCommandFlag(word) {
  let w = word.toLowerCase().replace(/^[/\u2013\u2014]/, "-");
  return w.length > 1 && "-command".startsWith(w);
}
function analyzeShell(command, ctx, depth = 0) {
  let findings = { level: 0, reasons: [], outside: [] }, add2 = (level, reason) => {
    level > findings.level && (findings.level = level), level > 0 && reason && !findings.reasons.includes(reason) && findings.reasons.push(reason);
  };
  /:\(\)\s*\{\s*:\s*\|\s*:\s*&\s*\}\s*;\s*:/.test(command) && add2(2, "Fork bomb"), /\b(curl|wget|iwr|invoke-webrequest|irm|invoke-restmethod)\b[^|]*\|\s*(sudo\s+)?((sh|bash|zsh|iex|invoke-expression|pwsh|powershell)\b|(python[\d.]*|node|ruby|perl)(\s+-)?\s*($|[\n;|&)"']))/i.test(command) && add2(1, "Runs a script downloaded from the network"), /downloadstring\s*\(/i.test(command) && /\b(iex|invoke-expression)\b/i.test(command) && add2(1, "Runs a script downloaded from the network");
  let segs = segments(tokenizeShell(withoutData(command))), cdOutside = !1;
  for (let seg of segs) {
    let cw2 = commandWords(seg.words), cmd = cw2.length ? baseName2(cw2[0]) : "", v10 = judgeCommand(seg.words, ctx);
    if (add2(v10.level, v10.reason), SHELL_EXES.has(cmd) && depth < 3) {
      let ps = cmd === "powershell" || cmd === "pwsh", idx = cw2.findIndex((w, i) => i > 0 && (/^(-c|-command|\/c|\/k|-encodedcommand)$/i.test(w) || ps && (isEncodedFlag(w) || isCommandFlag(w))));
      if (ps && idx < 0) {
        // Without -Command or -File the first word that is no option starts the command.
        let at = 1;
        for (; at < cw2.length && /^[-/]/.test(cw2[at]) && !/^[-/]f/i.test(cw2[at]); at++) /^[-/](ex|ep|w|v|o|i|co|cu|wo)/i.test(cw2[at]) && !/^[-/](in|wa)/i.test(cw2[at]) && at++;
        if (at < cw2.length && !/^[-/]f/i.test(cw2[at])) {
          let n = analyzePowerShell(cw2.slice(at).join(" "), ctx, depth + 1);
          for (let r of n.reasons) add2(n.level, r);
          findings.outside.push(...n.outside);
        }
      }
      if (idx > 0 && cw2[idx + 1]) {
        let nested = isEncodedFlag(cw2[idx]) ? (() => {
          try {
            return Buffer.from(cw2[idx + 1], "base64").toString("utf16le");
          } catch {
            return "";
          }
        })() : cw2.slice(idx + 1).join(" "), n = (ps ? analyzePowerShell : analyzeShell)(nested, ctx, depth + 1);
        add2(n.level, n.reasons[0] ?? "");
        for (let r of n.reasons.slice(1)) add2(n.level, r);
        findings.outside.push(...n.outside);
      }
    }
    if (cmd === "cd" || cmd === "pushd" || cmd === "set-location" || cmd === "sl") {
      let target = cw2[1] ? shellWordToPath(cw2[1], ctx) : null;
      cdOutside = target !== null && isOutside(target, ctx);
    }
    if (WRITE_COMMANDS.has(cmd) || cmd === "sed" && cw2.some((w) => /^-i/.test(w)) || cmd === "dd" && cw2.some((w) => /^of=/i.test(w))) {
      cdOutside && findings.outside.push("(cd outside the workspace)");
      for (let word of writeTargets(cmd, cw2.slice(1))) {
        let p = shellWordToPath(word, ctx);
        p && isOutside(p, ctx) && findings.outside.push(p);
      }
    }
    for (let r of seg.redirects) {
      DISK_DEVICE.test(r) && add2(2, "Writes raw data to a disk device");
      let p = shellWordToPath(r, ctx);
      p && isOutside(p, ctx) && findings.outside.push(p);
    }
  }
  return findings;
}
function pathCtx(c10) {
  let win = (c10.platform ?? process.platform) === "win32", realpath4 = c10.realpath ?? defaultRealpath3, P2 = win ? path32.win32 : path32.posix, base7 = { win, cwd: P2.resolve(c10.cwd), home: c10.homeDir ?? os8.homedir(), realpath: realpath4 }, rootsRaw = [c10.cwd, ...c10.additionalDirectories ?? []];
  return base7.roots = rootsRaw.map((r) => resolveReal3(r, { ...base7, roots: [], scratch: [] })), base7.scratch = (c10.scratchDirs ?? [os8.tmpdir()]).map((s) => resolveReal3(s, { ...base7, roots: [], scratch: [] })), base7;
}
function fileToolPaths(toolName, input2) {
  let keys2 = toolName === "NotebookEdit" || toolName === "NotebookRead" ? ["notebook_path", "file_path"] : ["file_path", "path"], out2 = [];
  for (let k2 of keys2) typeof input2[k2] == "string" && input2[k2] && out2.push(input2[k2]);
  return out2;
}
function assessRead(c10) {
  let strict = c10.strictReads === !0, verdict = checkReadBoundary(c10.toolName, c10.input, {
    cwd: c10.cwd,
    additionalDirectories: c10.additionalDirectories ?? [],
    extraRoots: strict ? [] : [...c10.scratchDirs ?? [os8.tmpdir()], ...c10.readRoots ?? []],
    extraAllowed: strict ? void 0 : c10.readAllowed,
    platform: c10.platform,
    homeDir: c10.homeDir,
    realpath: c10.realpath
  });
  if (verdict.inside) return NORMAL;
  let where2 = verdict.path ?? "(unknown path)";
  return {
    risk: "outside_workspace",
    block: !1,
    access: "read",
    paths: verdict.path ? [verdict.path] : [],
    via: "file_tool",
    reason: `Reads outside the workspace: ${where2} (${verdict.reason})`
  };
}
function assessToolCall(c10) {
  let input2 = c10.input && typeof c10.input == "object" ? c10.input : {};
  if (FILE_READ_TOOLS.has(c10.toolName)) return assessRead(c10);
  let ctx = pathCtx(c10), P2 = ctx.win ? path32.win32 : path32.posix;
  if (FILE_WRITE_TOOLS.has(c10.toolName)) {
    let outside2 = [];
    for (let raw2 of fileToolPaths(c10.toolName, input2)) {
      let abs = P2.isAbsolute(raw2) ? P2.resolve(raw2) : P2.resolve(ctx.cwd, raw2);
      isOutside(abs, ctx) && !c10.writeAllowed?.(resolveReal3(abs, ctx)) && outside2.push(abs);
    }
    if (outside2.length === 0) return NORMAL;
    let viaLink = resolveReal3(outside2[0], ctx).toLowerCase() !== P2.resolve(outside2[0]).toLowerCase();
    return {
      risk: "outside_workspace",
      block: !1,
      access: "write",
      paths: outside2,
      via: "file_tool",
      reason: `Writes outside the workspace${viaLink ? " (through a link)" : ""}: ${outside2[0]}`
    };
  }
  if (SHELL_TOOL_NAMES.has(c10.toolName) || c10.toolName === "Monitor") {
    let command = typeof input2.command == "string" ? input2.command : "";
    if (!command.trim()) return NORMAL;
    let f = c10.toolName === "PowerShell" ? analyzePowerShell(command, ctx) : analyzeShell(command, ctx);
    let gone = assessDeletion(command, c10.toolName === "PowerShell", { ...guarded(ctx), cwd: c10.shellCwd ? P2.resolve(c10.shellCwd) : ctx.cwd, real: (p) => resolveReal3(p, ctx), wipesDisk: ([name, ...words]) => judgeDisk(baseName2(name), words)?.level === 2 });
    if (gone.disk && f.level < 2) f.level = 2, f.reasons = ["Formats or overwrites a disk"];
    if (gone.system && f.level < 2) f.level = 2, f.reasons = ["Recursive delete of a drive root, the home folder or a system folder"];
    if ((gone.unknown || gone.tree) && f.level < 1) f.level = 1, f.reasons = ["Recursive delete"];
    return f.level === 2 ? { risk: "dangerous", block: !0, reason: f.reasons.join("; ") || "Catastrophic command", paths: f.outside, access: "command", via: "shell" } : f.level === 1 ? { risk: "dangerous", block: !1, reason: f.reasons.join("; "), paths: f.outside, access: "command", via: "shell", ...gone.unknown || gone.lost ? { unresolved: !0 } : {} } : f.outside.length > 0 ? { risk: "outside_workspace", block: !1, reason: `Command writes outside the workspace: ${f.outside[0]}`, paths: f.outside, access: "write", via: "shell" } : NORMAL;
  }
  return NORMAL;
}
/**
 * `sessionMode`: the mode the user gave the session. Only with bypass there is nothing asked, as in Claude Code; an agent
 * whose file gives itself that mode does not get it here. What `block` names stays refused, and a recursive delete whose
 * target the command does not tell (`unresolved`) is still asked about.
 */
function preToolUseDecision(a, opts) {
  if (!a.block && opts.permissionMode === "bypassPermissions" && opts.sessionMode === "bypassPermissions" && !a.unresolved && (a.risk === "dangerous" || a.access === "write")) return null;
  return a.block ? { decision: "deny", reason: `Blocked by the workbench safety check: ${a.reason}` } : a.risk === "dangerous" ? { decision: "ask", reason: `Needs a separate confirmation: ${a.reason}` } : a.risk === "outside_workspace" && a.access === "write" ? a.via === "file_tool" && opts.engineBlocksOutsideWrites ? null : { decision: "ask", reason: `Needs a separate confirmation: ${a.reason}` } : a.risk === "outside_workspace" && a.access === "read" ? opts.readBoundary === "workspace" ? { decision: "deny", reason: `Blocked by the workbench safety check: only files inside the workspace may be read here. ${a.reason}` } : opts.permissionMode === "bypassPermissions" ? null : { decision: "ask", reason: `Needs a separate confirmation: ${a.reason}` } : null;
}
function createPermissionGuard(opts = {}) {
  return async (req2) => {
    let r = req2.request;
    if (r.kind !== "tool") return { risk: "normal" };
    let a = assessToolCall({
      toolName: r.toolName,
      input: r.input,
      cwd: req2.cwd,
      additionalDirectories: req2.additionalDirectories,
      platform: opts.platform,
      homeDir: opts.homeDir,
      scratchDirs: opts.scratchDirs,
      realpath: opts.realpath
    });
    return a.risk === "normal" && r.blockedPath && assessToolCall({
      toolName: "Write",
      input: { file_path: r.blockedPath },
      cwd: req2.cwd,
      additionalDirectories: req2.additionalDirectories,
      platform: opts.platform,
      homeDir: opts.homeDir,
      scratchDirs: opts.scratchDirs,
      realpath: opts.realpath
    }).risk === "outside_workspace" ? { risk: "outside_workspace", reason: `Path resolves outside the workspace: ${r.blockedPath}` } : a.block ? { risk: "dangerous", autoDeny: !0, reason: a.reason ?? "Catastrophic command" } : a.risk === "normal" ? { risk: "normal" } : { risk: a.risk, reason: a.reason ?? void 0 };
  };
}
/** A disk or a part of one; memory, terminals, /dev/null and loop devices (files) are none. */
const DISK_DEVICE = /^(\/dev\/(r?disk\d|[shv]d[a-z]|xvd[a-z]|nvme\d|mmcblk\d|md\d|dm-\d|sr\d|cdrom|mapper\/(?!control)|disk\/)|[\\/]{2}[?.][\\/](physicaldrive|harddisk|cdrom|volume\{|[a-z]:$))/i;
let NORMAL, FILE_WRITE_TOOLS: Set<string>, FILE_READ_TOOLS: Set<string>, SHELL_TOOL_NAMES: Set<string>, WRITE_COMMANDS, CMD_STYLE_COMMANDS, SHELL_EXES, COPY_LIKE;

    NORMAL = { risk: "normal", block: !1, reason: null, paths: [], access: null, via: null }, FILE_WRITE_TOOLS = /* @__PURE__ */ new Set(["Write", "Edit", "MultiEdit", "NotebookEdit"]), FILE_READ_TOOLS = /* @__PURE__ */ new Set(["Read", "Glob", "Grep", "LS", "NotebookRead"]), SHELL_TOOL_NAMES = /* @__PURE__ */ new Set(["Bash", "PowerShell"]);
    WRITE_COMMANDS = /* @__PURE__ */ new Set([
      "rm",
      "rmdir",
      "mv",
      "cp",
      "mkdir",
      "touch",
      "tee",
      "ln",
      "chmod",
      "chown",
      "truncate",
      "install",
      "rsync",
      "unlink",
      "shred",
      "del",
      "erase",
      "rd",
      "copy",
      "xcopy",
      "robocopy",
      "move",
      "ren",
      "rename",
      "mklink",
      "md",
      "remove-item",
      "ri",
      "move-item",
      "mi",
      "copy-item",
      "cpi",
      "new-item",
      "ni",
      "set-content",
      "sc",
      "add-content",
      "ac",
      "out-file",
      "rename-item",
      "rni",
      "clear-content",
      "clc",
      "tee-object",
      "invoke-webrequest",
      "iwr",
      "expand-archive",
      "compress-archive"
    ]), CMD_STYLE_COMMANDS = /* @__PURE__ */ new Set([
      "rd",
      "rmdir",
      "del",
      "erase",
      "copy",
      "xcopy",
      "robocopy",
      "move",
      "ren",
      "rename",
      "md",
      "mklink",
      "format",
      "cipher",
      "reg",
      "taskkill",
      "icacls",
      "takeown",
      "attrib",
      "shutdown",
      "vssadmin",
      "wbadmin",
      "bcdedit",
      "schtasks",
      "sc",
      "netsh",
      "setx"
    ]);
    SHELL_EXES = /* @__PURE__ */ new Set(["bash", "sh", "zsh", "dash", "powershell", "pwsh", "cmd"]), COPY_LIKE = /* @__PURE__ */ new Set(["cp", "copy", "xcopy", "robocopy", "install", "rsync", "ln", "copy-item", "cpi", "expand-archive", "compress-archive"]);

export { CMD_STYLE_COMMANDS, COPY_LIKE, FILE_READ_TOOLS, FILE_WRITE_TOOLS, NORMAL, SHELL_EXES, SHELL_TOOL_NAMES, WRITE_COMMANDS, analyzePowerShell, analyzeShell, assessRead, assessToolCall, baseName2, commandWords, createPermissionGuard, defaultRealpath3, fileToolPaths, flagSet, hasPsParam, isCriticalTarget, isOutside, isRecursive, judgeCommand, lowerArgs, pathCtx, preToolUseDecision, resolveReal3, sameOrInside3, segments, shellWordToPath, tokenizeShell, writeTargets };
