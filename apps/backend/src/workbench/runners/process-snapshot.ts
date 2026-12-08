// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { state } from "../../routes/workbench/computer-use";

import { spawn as spawn3 } from "node:child_process";
import path35 from "node:path";
import readline from "node:readline";
function isVerifiedChild(child, parent) {
  return child.ppid !== parent.pid ? "stale_parent_link" : !(child.createdMs > 0) || !(parent.createdMs > 0) ? "unknown_creation_time" : child.createdMs > parent.createdMs ? null : "stale_parent_link";
}
function verifiedDescendants(procs, root2) {
  let byParent = /* @__PURE__ */ new Map();
  for (let p of procs) {
    if (p.pid === p.ppid) continue;
    let list = byParent.get(p.ppid) ?? [];
    list.push(p), byParent.set(p.ppid, list);
  }
  let descendants = [], rejected = [], seen = /* @__PURE__ */ new Set([root2.pid]), queue = [root2];
  for (; queue.length; ) {
    let parent = queue.shift();
    for (let child of byParent.get(parent.pid) ?? []) {
      if (seen.has(child.pid)) continue;
      let reason = isVerifiedChild(child, parent);
      if (reason) {
        rejected.push({ proc: child, parentPid: parent.pid, reason });
        continue;
      }
      seen.add(child.pid), descendants.push(child), queue.push(child);
    }
  }
  return { descendants, rejected };
}
function oneLine(text9) {
  return text9.split(/\r?\n/).map((l2) => l2.trim()).filter(Boolean).join(" ");
}
function snapshotHelperScript(mode = "toolhelp") {
  let csharp = oneLine(CSHARP_SOURCE).replace(/'/g, "''");
  return oneLine(POWERSHELL_LOOP).replace("__MODE__", mode).replace("__CSHARP__", () => csharp);
}
function snapshotHelperLaunch(env2 = process.env) {
  let root2 = env2.SystemRoot || env2.SYSTEMROOT || env2.windir || "C:\\Windows";
  return {
    command: path35.win32.join(root2, "System32", "WindowsPowerShell", "v1.0", "powershell.exe"),
    args: ["-NoLogo", "-NoProfile", "-NonInteractive", "-Command", "-"]
  };
}
function snapshotHelperEnv(base7 = process.env) {
  let keep = [
    "SystemRoot",
    "SYSTEMROOT",
    "windir",
    "WINDIR",
    "SystemDrive",
    "ComSpec",
    "PATHEXT",
    "TEMP",
    "TMP",
    "USERPROFILE",
    "LOCALAPPDATA",
    "APPDATA",
    "ProgramData",
    "ProgramFiles",
    "ProgramFiles(x86)",
    "CommonProgramFiles",
    "NUMBER_OF_PROCESSORS",
    "PROCESSOR_ARCHITECTURE",
    "PSModulePath",
    "USERNAME",
    "USERDOMAIN",
    "COMPUTERNAME"
  ], out2 = {};
  for (let [k2, v10] of Object.entries(base7))
    v10 !== void 0 && keep.some((n) => n.toLowerCase() === k2.toLowerCase()) && (out2[k2] = v10);
  let root2 = base7.SystemRoot || base7.SYSTEMROOT || base7.windir || "C:\\Windows";
  return out2.Path = [`${root2}\\System32`, root2, `${root2}\\System32\\WindowsPowerShell\\v1.0`].join(";"), out2;
}
function parseTree(json3) {
  let raw2;
  try {
    raw2 = JSON.parse(json3);
  } catch {
    return null;
  }
  if (!Array.isArray(raw2)) return null;
  let rows = raw2.length > 0 && !Array.isArray(raw2[0]) ? [raw2] : raw2, out2 = [];
  for (let r of rows) {
    if (!Array.isArray(r) || r.length < 4) continue;
    let [pid, ppid, created3, name40, cmd] = r;
    typeof pid != "number" || typeof ppid != "number" || out2.push({ pid, ppid, createdMs: typeof created3 == "number" ? created3 : 0, name: String(name40 ?? ""), commandLine: typeof cmd == "string" ? cmd : null });
  }
  return out2;
}
function parseKillOutcomes(json3) {
  let raw2;
  try {
    raw2 = JSON.parse(json3);
  } catch {
    return null;
  }
  if (!Array.isArray(raw2)) return null;
  let out2 = [];
  for (let r of raw2)
    !Array.isArray(r) || typeof r[0] != "number" || typeof r[1] != "string" || !KILL_STATUSES.has(r[1]) || out2.push({ pid: r[0], status: r[1] });
  return out2;
}
function sharedProcessSnapshotter() {
  return shared2 ??= new ProcessSnapshotter(), shared2;
}
function shutdownProcessSnapshotter() {
  shared2?.stop();
}
let CSHARP_SOURCE, POWERSHELL_LOOP, ProcessSnapshotter, KILL_STATUSES, shared2;

    CSHARP_SOURCE = String.raw`
using System;
using System.Collections.Generic;
using System.Runtime.InteropServices;
using System.Text;
public static class FluxgateWbProcSnap {
  [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)]
  struct PROCESSENTRY32W { public uint dwSize; public uint cntUsage; public uint th32ProcessID; public IntPtr th32DefaultHeapID; public uint th32ModuleID; public uint cntThreads; public uint th32ParentProcessID; public int pcPriClassBase; public uint dwFlags; [MarshalAs(UnmanagedType.ByValTStr, SizeConst = 260)] public string szExeFile; }
  [StructLayout(LayoutKind.Sequential)]
  struct UNICODE_STRING { public ushort Length; public ushort MaximumLength; public IntPtr Buffer; }
  [DllImport("kernel32.dll", SetLastError = true)] static extern IntPtr CreateToolhelp32Snapshot(uint flags, uint pid);
  [DllImport("kernel32.dll", CharSet = CharSet.Unicode)] static extern bool Process32FirstW(IntPtr h, ref PROCESSENTRY32W e);
  [DllImport("kernel32.dll", CharSet = CharSet.Unicode)] static extern bool Process32NextW(IntPtr h, ref PROCESSENTRY32W e);
  [DllImport("kernel32.dll")] static extern bool CloseHandle(IntPtr h);
  [DllImport("kernel32.dll", SetLastError = true)] static extern IntPtr OpenProcess(uint access, bool inherit, uint pid);
  [DllImport("kernel32.dll")] static extern bool GetProcessTimes(IntPtr h, out long c, out long e, out long k, out long u);
  [DllImport("kernel32.dll")] static extern bool GetExitCodeProcess(IntPtr h, out uint code);
  [DllImport("kernel32.dll")] static extern bool TerminateProcess(IntPtr h, uint code);
  [DllImport("ntdll.dll")] static extern int NtQueryInformationProcess(IntPtr h, int cls, IntPtr buf, int len, out int ret);
  static string Esc(string s) {
    if (s == null) return "null";
    var sb = new StringBuilder("\"");
    foreach (char ch in s) {
      if (ch == '"') sb.Append("\\\""); else if (ch == '\\') sb.Append("\\\\");
      else if (ch < 0x20) sb.Append("\\u").Append(((int)ch).ToString("x4")); else sb.Append(ch);
    }
    return sb.Append('"').ToString();
  }
  static string CommandLine(IntPtr ph) {
    int len = 0;
    NtQueryInformationProcess(ph, 60, IntPtr.Zero, 0, out len);
    if (len <= 0 || len > 1 << 20) return null;
    IntPtr buf = Marshal.AllocHGlobal(len);
    try {
      if (NtQueryInformationProcess(ph, 60, buf, len, out len) != 0) return null;
      var us = (UNICODE_STRING)Marshal.PtrToStructure(buf, typeof(UNICODE_STRING));
      if (us.Buffer == IntPtr.Zero || us.Length == 0) return null;
      return Marshal.PtrToStringUni(us.Buffer, us.Length / 2);
    } finally { Marshal.FreeHGlobal(buf); }
  }
  public static string Tree(string roots) {
    var all = new List<PROCESSENTRY32W>();
    IntPtr h = CreateToolhelp32Snapshot(2, 0);
    var e = new PROCESSENTRY32W(); e.dwSize = (uint)Marshal.SizeOf(typeof(PROCESSENTRY32W));
    if (Process32FirstW(h, ref e)) { do { all.Add(e); } while (Process32NextW(h, ref e)); }
    CloseHandle(h);
    var keep = new HashSet<uint>();
    foreach (var r in roots.Split(',')) { uint v; if (uint.TryParse(r, out v) && v != 0) keep.Add(v); }
    bool grew = true;
    while (grew) { grew = false; foreach (var p in all) { if (!keep.Contains(p.th32ProcessID) && keep.Contains(p.th32ParentProcessID) && p.th32ProcessID != 0) { keep.Add(p.th32ProcessID); grew = true; } } }
    var sb = new StringBuilder("[");
    bool first = true;
    foreach (var p in all) {
      if (!keep.Contains(p.th32ProcessID)) continue;
      long created = 0; string cmd = null;
      IntPtr ph = OpenProcess(0x1000, false, p.th32ProcessID);
      if (ph != IntPtr.Zero) {
        long c, x, k, u;
        if (GetProcessTimes(ph, out c, out x, out k, out u)) created = (c - 116444736000000000L) / 10000;
        try { cmd = CommandLine(ph); } catch { cmd = null; }
        CloseHandle(ph);
      }
      if (!first) sb.Append(','); first = false;
      sb.Append('[').Append(p.th32ProcessID).Append(',').Append(p.th32ParentProcessID).Append(',').Append(created).Append(',').Append(Esc(p.szExeFile)).Append(',').Append(Esc(cmd)).Append(']');
    }
    return sb.Append(']').ToString();
  }
  public static string Kill(string targets) {
    var sb = new StringBuilder("[");
    bool first = true;
    foreach (var t in targets.Split(',')) {
      var kv = t.Split(':'); uint pid; long expect;
      if (kv.Length != 2 || !uint.TryParse(kv[0], out pid) || !long.TryParse(kv[1], out expect) || pid == 0 || expect <= 0) continue;
      string status;
      IntPtr ph = OpenProcess(0x1001, false, pid);
      if (ph == IntPtr.Zero) {
        status = Marshal.GetLastWin32Error() == 87 ? "gone" : "denied";
      } else {
        try {
          long c, x, k, u; uint code;
          if (!GetProcessTimes(ph, out c, out x, out k, out u)) status = "unverified";
          else if ((c - 116444736000000000L) / 10000 != expect) status = "mismatch";
          else if (!GetExitCodeProcess(ph, out code)) status = "unverified";
          else if (code != 259) status = "exited";
          else status = TerminateProcess(ph, 1) ? "killed" : "failed";
        } finally { CloseHandle(ph); }
      }
      if (!first) sb.Append(','); first = false;
      sb.Append('[').Append(pid).Append(",\"").Append(status).Append("\"]");
    }
    return sb.Append(']').ToString();
  }
}
`, POWERSHELL_LOOP = String.raw`
$ErrorActionPreference = 'Stop';
$ProgressPreference = 'SilentlyContinue';
[Console]::OutputEncoding = New-Object System.Text.UTF8Encoding($false);
$mode = '__MODE__';
if ($mode -eq 'toolhelp') { try { Add-Type -TypeDefinition '__CSHARP__'; } catch { $mode = 'cim'; }; };
function Get-CimTree([string]$roots) {
  $all = Get-CimInstance Win32_Process -Property ProcessId,ParentProcessId,Name,CreationDate,CommandLine;
  $keep = @{}; foreach ($r in $roots.Split(',')) { if ($r -match '^[0-9]+$') { $keep[[int]$r] = $true; }; }; $grew = $true;
  while ($grew) { $grew = $false; foreach ($p in $all) { if (-not $keep.ContainsKey([int]$p.ProcessId) -and $keep.ContainsKey([int]$p.ParentProcessId) -and $p.ProcessId -ne 0) { $keep[[int]$p.ProcessId] = $true; $grew = $true; }; }; };
  $rows = @(foreach ($p in $all) { if ($keep.ContainsKey([int]$p.ProcessId)) { $c = 0; if ($p.CreationDate) { $c = ([DateTimeOffset]$p.CreationDate).ToUnixTimeMilliseconds(); }; ,@([int]$p.ProcessId, [int]$p.ParentProcessId, $c, [string]$p.Name, $p.CommandLine); }; });
  if ($rows.Count -eq 0) { return '[]'; };
  return (ConvertTo-Json -InputObject $rows -Compress -Depth 3);
};
[Console]::Out.WriteLine('READY ' + $mode);
[Console]::Out.Flush();
while ($true) {
  $line = [Console]::In.ReadLine();
  if ($line -eq $null -or $line -eq 'exit') { break; };
  $parts = $line.Split(' ');
  $out = '[]';
  try {
    if ($parts.Length -ge 3 -and $parts[1] -eq 'tree') {
      if ($mode -eq 'toolhelp') { $out = [FluxgateWbProcSnap]::Tree($parts[2]); } else { $out = Get-CimTree $parts[2]; };
    } elseif ($parts.Length -ge 3 -and $parts[1] -eq 'kill') {
      if ($mode -eq 'toolhelp') { $out = [FluxgateWbProcSnap]::Kill($parts[2]); } else { $out = 'ERR'; };
    };
  } catch { $out = 'ERR'; };
  [Console]::Out.WriteLine($parts[0] + ' ' + $out);
  [Console]::Out.Flush();
};
`;
    ProcessSnapshotter = class {
      child = null;
      ready = null;
      waiting = /* @__PURE__ */ new Map();
      nextId = 1;
      holders = 0;
      _mode = null;
      _state = "idle";
      opts;
      constructor(opts = {}) {
        this.opts = opts;
      }
      get state() {
        return this._state;
      }
      get mode() {
        return this._mode;
      }
      get pid() {
        return this.child?.pid ?? null;
      }
      /** Count a holder and start the helper if needed (does not wait for it). */
      acquire() {
        this.holders++, this.start();
      }
      /** Drop a holder; the helper ends when nobody holds it. */
      release() {
        this.holders = Math.max(0, this.holders - 1), this.holders === 0 && this.stop();
      }
      start() {
        return process.platform !== "win32" ? (this._state = "failed", Promise.resolve(!1)) : this.ready ? this.ready : (this._state = "starting", this.ready = new Promise((resolve10) => {
          let settled = !1, done = (ok3) => {
            settled || (settled = !0, this._state = ok3 ? "ready" : "failed", resolve10(ok3));
          }, child;
          try {
            let launch = snapshotHelperLaunch();
            child = spawn3(launch.command, launch.args, { stdio: ["pipe", "pipe", "pipe"], windowsHide: !0, env: snapshotHelperEnv() }), child.stdin.on("error", () => {
            }), child.stdin.write(`${snapshotHelperScript(this.opts.forceCim ? "cim" : "toolhelp")}
`);
          } catch (err) {
            this.opts.log?.(`process snapshot helper failed to spawn: ${String(err?.message ?? err)}`), done(!1);
            return;
          }
          this.child = child, child.unref(), child.stdin.unref?.(), child.stdout.unref?.(), child.stderr.unref?.(), child.stderr.on("data", () => {
          });
          let timer = setTimeout(() => {
            this.opts.log?.("process snapshot helper did not become ready in time"), done(!1), this.stop();
          }, this.opts.startTimeoutMs ?? 15e3);
          timer.unref?.(), readline.createInterface({ input: child.stdout }).on("line", (line) => {
            if (line.startsWith("READY ")) {
              clearTimeout(timer), this._mode = line.slice(6).trim() === "cim" ? "cim" : "toolhelp", this._mode === "cim" && this.opts.log?.("process snapshot helper runs in CIM fallback mode"), done(!0);
              return;
            }
            let space = line.indexOf(" "), id = space > 0 ? line.slice(0, space) : line, waiter = this.waiting.get(id);
            waiter && (this.waiting.delete(id), waiter(space > 0 ? line.slice(space + 1) : ""));
          });
          let onGone = () => {
            clearTimeout(timer), done(!1);
            for (let [id, w] of this.waiting)
              this.waiting.delete(id), w(null);
            this.child === child && (this.child = null, this.ready = null, this._state = "idle");
          };
          child.on("exit", onGone), child.on("error", onGone);
        }), this.ready);
      }
      /**
       * Processes of the trees rooted at `roots` (roots included, if alive), following RAW parent
       * links: the result can contain unrelated older processes whose recorded parent pid was reused
       * by a process in the tree. Filter with verifiedDescendants() before acting on it.
       * null = helper unavailable / timed out.
       */
      async tree(roots) {
        let list = (typeof roots == "number" ? [roots] : [...roots]).filter((p) => Number.isInteger(p) && p > 0);
        if (list.length === 0) return [];
        let line = await this.request(`tree ${list.join(",")}`);
        return line === null || line === "ERR" ? null : parseTree(line);
      }
      /**
       * Terminate each process only if the pid still carries the recorded creation time (checked and
       * terminated through one handle, so a reused pid is never hit). Children should come first in
       * `targets`. null = no identity-pinned kill available (helper down, timed out, CIM fallback):
       * callers must then leave the processes alone.
       */
      async killIdentified(targets) {
        let list = targets.filter((t2) => Number.isInteger(t2.pid) && t2.pid > 0 && Number.isInteger(t2.createdMs) && t2.createdMs > 0);
        if (list.length === 0) return [];
        let line = await this.request(`kill ${list.map((t2) => `${t2.pid}:${t2.createdMs}`).join(",")}`);
        return line === null || line === "ERR" ? null : parseKillOutcomes(line);
      }
      async request(body6) {
        let ok3 = await this.start(), child = this.child;
        if (!ok3 || !child) return null;
        let id = `q${this.nextId++}`;
        return await new Promise((resolve10) => {
          let timer = setTimeout(() => {
            this.waiting.delete(id), resolve10(null);
          }, this.opts.requestTimeoutMs ?? 5e3);
          timer.unref?.(), this.waiting.set(id, (l2) => {
            clearTimeout(timer), resolve10(l2);
          });
          try {
            child.stdin.write(`${id} ${body6}
`);
          } catch {
            clearTimeout(timer), this.waiting.delete(id), resolve10(null);
          }
        });
      }
      stop() {
        let child = this.child;
        if (!child) return;
        this.child = null, this.ready = null, this._state = "idle";
        try {
          child.stdin.write(`exit
`);
        } catch {
        }
        try {
          child.stdin.end();
        } catch {
        }
        let t2 = setTimeout(() => {
          try {
            child.kill();
          } catch {
          }
        }, 1500);
        t2.unref?.(), child.once("exit", () => clearTimeout(t2));
      }
    };
    KILL_STATUSES = /* @__PURE__ */ new Set(["killed", "gone", "exited", "mismatch", "denied", "unverified", "failed"]);
    shared2 = null;

export { CSHARP_SOURCE, KILL_STATUSES, POWERSHELL_LOOP, ProcessSnapshotter, isVerifiedChild, oneLine, parseKillOutcomes, parseTree, shared2, sharedProcessSnapshotter, shutdownProcessSnapshotter, snapshotHelperEnv, snapshotHelperLaunch, snapshotHelperScript, verifiedDescendants };
