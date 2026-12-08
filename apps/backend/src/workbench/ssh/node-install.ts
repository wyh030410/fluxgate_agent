// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { WorkbenchError } from "../errors";
import { isValidSha256 } from "./engine-manifest";
import { NODE_MAX_ARCHIVE_BYTES, NODE_MIN_GLIBC, NODE_REQUIRED_BYTES, PINNED_NODE, isApprovedSourceBase, isNodePlatform, nodeArchiveUrl, nodeTopDir, validateNodeManifest } from "./node-manifest";
import { shQuote } from "./ssh-args";
import { extractFromTgz } from "./tgz";

import { createHash as createHash32 } from "node:crypto";
import fs81 from "node:fs";
import path99 from "node:path";
function header4(tag) {
  return `# FLUXGATE_SCRIPT=${tag}
echo FLUXGATE_READY
`;
}
function assertVersion(v10) {
  if (!/^\d+\.\d+\.\d+$/.test(v10)) throw new WorkbenchError("INTERNAL", "invalid pinned node version");
}
function assertPlatform(p) {
  if (!isNodePlatform(p)) throw new WorkbenchError("INTERNAL", "invalid node platform");
}
function assertFormat(f) {
  if (f !== "tar.xz" && f !== "tar.gz") throw new WorkbenchError("INTERNAL", "invalid node archive format");
}
function assertSha(s) {
  if (!isValidSha256(s)) throw new WorkbenchError("INTERNAL", "invalid sha256");
}
function nodeProbeScript(version4) {
  return assertVersion(version4), `${header4("node_probe")}set +e
umask 077
${SHA256_FN}
os=$(uname -s 2>/dev/null)
arch=$(uname -m 2>/dev/null)
echo "FLUXGATE_NP os=$os"
echo "FLUXGATE_NP arch=$arch"
if [ "$os" = Linux ]; then
  if ls /lib/ld-musl-* >/dev/null 2>&1 || (ldd --version 2>&1 | grep -qi musl); then
    echo "FLUXGATE_NP libc=musl"
  else
    v=$(ldd --version 2>/dev/null | head -n 1 | sed -n 's/.* \\([0-9][0-9]*\\.[0-9][0-9]*\\).*/\\1/p')
    echo "FLUXGATE_NP libc=glibc"
    echo "FLUXGATE_NP glibc=$v"
  fi
fi
if [ "$os" = Darwin ]; then echo "FLUXGATE_NP macos=$(sw_vers -productVersion 2>/dev/null)"; fi
n=$(command -v node 2>/dev/null)
if [ -n "$n" ] && [ -x "$n" ]; then
  nv=$("$n" -e 'process.stdout.write(process.versions.node)' 2>/dev/null)
  echo "FLUXGATE_NP system_node=$n"
  echo "FLUXGATE_NP system_node_version=$nv"
fi
base="$HOME/.fluxgate/remote"
l="$base/runtime/node"
if [ -L "$l" ]; then
  t=$(readlink "$l")
  case "$t" in "$base/node/"*) echo "FLUXGATE_NP link=ours";; *) echo "FLUXGATE_NP link=other";; esac
  echo "FLUXGATE_NP link_target=$t"
elif [ -e "$l" ]; then
  echo "FLUXGATE_NP link=other"
else
  echo "FLUXGATE_NP link=none"
fi
if [ -x "$l/bin/node" ]; then echo "FLUXGATE_NP runtime_version=$("$l/bin/node" -e 'process.stdout.write(process.versions.node)' 2>/dev/null)"; fi
d="$base/node/${version4}"
if [ -f "$d/bin/node" ]; then
  echo "FLUXGATE_NP pinned=1"
  echo "FLUXGATE_NP pinned_sum=$(sum "$d/bin/node")"
  echo "FLUXGATE_NP pinned_recorded=$(sed -n 's/^sha256=//p' "$d/.fluxgate-node" 2>/dev/null)"
fi
for t in curl wget tar xz gzip; do command -v $t >/dev/null 2>&1 && echo "FLUXGATE_NP $t=1"; done
if command -v sha256sum >/dev/null 2>&1 || command -v shasum >/dev/null 2>&1; then echo "FLUXGATE_NP sha256=1"; fi
mkdir -p "$base" 2>/dev/null
df -Pk "$base" 2>/dev/null | awk 'NR==2 {print "FLUXGATE_NP free_kb=" $4}'
echo FLUXGATE_NP_END
`;
}
function parseNodeProbe(stdout) {
  let kv2 = {};
  for (let m of stdout.matchAll(/^FLUXGATE_NP ([a-z_0-9]+)=(.*)$/gm)) kv2[m[1]] = m[2].trim();
  let rawOs = kv2.os ?? "", rawArch = kv2.arch ?? "", os19 = rawOs === "Linux" ? "linux" : rawOs === "Darwin" ? "darwin" : /MINGW|MSYS|CYGWIN|Windows/i.test(rawOs) ? "windows" : "unknown", arch = /^(x86_64|amd64)$/i.test(rawArch) ? "x64" : /^(aarch64|arm64|armv8.*)$/i.test(rawArch) ? "arm64" : "unsupported", libc = os19 !== "linux" ? "none" : kv2.libc === "musl" ? "musl" : kv2.libc === "glibc" ? "glibc" : "unknown", gm2 = /^(\d+)\.(\d+)$/.exec(kv2.glibc ?? ""), version4 = (v10) => v10 && /^\d+\.\d+\.\d+/.test(v10) ? v10 : null, sysVersion = version4(kv2.system_node_version), sha = (v10) => v10 && /^[0-9a-f]{64}$/.test(v10) ? v10 : null;
  return {
    os: os19,
    arch,
    rawOs,
    rawArch,
    libc,
    glibcVersion: gm2 ? [Number(gm2[1]), Number(gm2[2])] : null,
    macosVersion: kv2.macos || null,
    systemNode: kv2.system_node && sysVersion ? { path: kv2.system_node, version: sysVersion } : null,
    runtimeLink: kv2.link === "ours" ? "ours" : kv2.link === "other" ? "other" : "none",
    runtimeLinkTarget: kv2.link_target || null,
    runtimeNodeVersion: version4(kv2.runtime_version),
    pinned: { present: kv2.pinned === "1", sum: sha(kv2.pinned_sum), recorded: sha(kv2.pinned_recorded) },
    tools: { curl: kv2.curl === "1", wget: kv2.wget === "1", tar: kv2.tar === "1", xz: kv2.xz === "1", gzip: kv2.gzip === "1", sha256: kv2.sha256 === "1" },
    freeBytes: kv2.free_kb && /^\d+$/.test(kv2.free_kb) ? Number(kv2.free_kb) * 1024 : null,
    complete: /^FLUXGATE_NP_END$/m.test(stdout)
  };
}
function major5(v10) {
  let n = Number(String(v10 ?? "").split(".")[0]);
  return Number.isFinite(n) ? n : 0;
}
function nodePlatformFor(p) {
  return p.arch === "unsupported" ? null : p.os === "darwin" ? `darwin-${p.arch}` : p.os === "linux" && p.libc === "glibc" ? `linux-${p.arch}` : null;
}
function planNodeRuntime(p, m = PINNED_NODE) {
  if (p.systemNode && major5(p.systemNode.version) >= m.minSystemMajor) return { action: "system", path: p.systemNode.path, version: p.systemNode.version };
  if (p.runtimeLink === "other" && major5(p.runtimeNodeVersion) >= m.minSystemMajor) return { action: "runtime_present", version: p.runtimeNodeVersion };
  let platform2 = nodePlatformFor(p);
  if (p.pinned.present && p.pinned.sum && p.pinned.sum === p.pinned.recorded && p.runtimeLink !== "other") return { action: "existing", platform: platform2 };
  if (p.runtimeLink === "other")
    return { action: "unsupported", reason: "runtime_path_taken", hint: "ssh_node_runtime_path_taken", detail: `~/.fluxgate/remote/runtime/node exists and is not ours (${p.runtimeLinkTarget ?? "not a symlink"}); it does not run Node ${m.minSystemMajor}+` };
  if (p.os === "windows" || p.os === "unknown") return { action: "unsupported", reason: "os", hint: "ssh_node_unsupported_platform", detail: `no official Node.js build is installed automatically on ${p.rawOs || "this system"}` };
  if (p.arch === "unsupported") return { action: "unsupported", reason: "arch", hint: "ssh_node_unsupported_platform", detail: `no official Node.js build for processor ${p.rawArch || "?"}` };
  if (p.os === "linux") {
    if (p.libc === "musl")
      return { action: "unsupported", reason: "musl", hint: "ssh_node_musl_unsupported", detail: `nodejs.org has no official musl build; install Node.js ${m.minSystemMajor} or newer with the system package manager (Alpine: apk add nodejs)` };
    if (p.libc !== "glibc") return { action: "unsupported", reason: "libc_unknown", hint: "ssh_node_unsupported_platform", detail: "could not identify the C library (ldd --version)" };
    if (p.glibcVersion) {
      let [a, b] = p.glibcVersion;
      if (a < NODE_MIN_GLIBC[0] || a === NODE_MIN_GLIBC[0] && b < NODE_MIN_GLIBC[1])
        return { action: "unsupported", reason: "glibc_too_old", hint: "ssh_node_glibc_too_old", detail: `glibc ${a}.${b} is older than ${NODE_MIN_GLIBC.join(".")}, which the official Node.js ${m.version} build needs; install Node.js ${m.minSystemMajor} or newer from the distribution` };
    }
  }
  let format = p.tools.xz ? "tar.xz" : "tar.gz", decompressor = format === "tar.xz" ? p.tools.xz : p.tools.gzip || p.os === "darwin", remoteExtract = p.tools.tar && decompressor && p.tools.sha256, remoteDownload = remoteExtract && (p.tools.curl || p.tools.wget);
  return { action: "install", platform: platform2, format, remoteDownload, remoteExtract };
}
function installTail(version4, platform2, format, archiveSha) {
  let top = nodeTopDir(version4, platform2);
  return `mkdir "$tmp/x" 2>/dev/null || { echo FLUXGATE_ERR=ENOSPC; fail 3; }
tar -x${format === "tar.xz" ? "J" : "z"}f "$tmp/a" -C "$tmp/x" ${shQuote(`${top}/bin/node`)} ${shQuote(`${top}/LICENSE`)} 2>"$tmp/err" || { classify "$tmp/err" && fail 3; echo "FLUXGATE_DL_FAIL reason=extract"; fail 4; }
n="$tmp/x/${top}/bin/node"
if [ ! -f "$n" ] || [ -L "$n" ]; then echo "FLUXGATE_DL_FAIL reason=extract"; fail 4; fi
chmod 700 "$n"
bs=$(sum "$n")
printf 'version=%s\\nplatform=%s\\narchive=%s\\narchive_sha256=%s\\nsha256=%s\\n' ${version4} ${platform2} ${shQuote(`${top}.${format}`)} ${archiveSha} "$bs" > "$tmp/x/${top}/.fluxgate-node" || { echo FLUXGATE_ERR=ENOSPC; fail 3; }
place "$tmp/x/${top}"
echo "FLUXGATE_NODE_SUM=$bs"
echo FLUXGATE_NODE_INSTALLED
`;
}
function placeFn(version4) {
  return `place() {
  d="$base/${version4}"
  rm -rf "$d.old" 2>/dev/null
  if [ -e "$d" ]; then mv -f "$d" "$d.old" 2>"$tmp/err" || { echo FLUXGATE_ERR=SERVER_NOT_RUNNABLE; fail 3; }; fi
  if ! mv -f "$1" "$d" 2>"$tmp/err"; then [ -e "$d.old" ] && mv -f "$d.old" "$d"; classify "$tmp/err" && fail 3; echo FLUXGATE_ERR=SERVER_NOT_RUNNABLE; fail 3; fi
  rm -rf "$d.old" "$tmp"
  chmod 700 "$base" "$d" "$d/bin" 2>/dev/null
}`;
}
function prologue(version4, tmpName) {
  return `umask 077
base="$HOME/.fluxgate/remote/node"
${SHA256_FN}
${CLASSIFY_FN2}
mkdir -p "$base" 2>/dev/null || { echo FLUXGATE_ERR=SERVER_NOT_RUNNABLE; exit 3; }
tmp="$base/${tmpName}"
fail() { rm -rf "$tmp"; exit "$1"; }
${placeFn(version4)}
`;
}
function nodeDownloadScript(version4, platform2, format, url2, expected, maxBytes = NODE_MAX_ARCHIVE_BYTES) {
  if (assertVersion(version4), assertPlatform(platform2), assertFormat(format), assertSha(expected), !/^https?:\/\/[A-Za-z0-9.:/_~-]+$/.test(url2)) throw new WorkbenchError("INTERNAL", "invalid node archive url");
  return `${header4("node_download")}${prologue(version4, ".partial.$$")}url=${shQuote(url2)}
expected=${expected}
rm -rf "$tmp"
mkdir "$tmp" 2>/dev/null || { echo FLUXGATE_ERR=ENOSPC; exit 3; }
code=000
rc=0
if command -v curl >/dev/null 2>&1; then
  code=$(curl -sS -L --connect-timeout 20 --max-time 900 --max-filesize ${maxBytes} -o "$tmp/a" -w '%{http_code}' "$url" 2>"$tmp/err") || rc=$?
elif command -v wget >/dev/null 2>&1; then
  wget -q -T 60 -O "$tmp/a" "$url" 2>"$tmp/err" || rc=$?
  if grep -q ' 429\\| 502\\| 503\\| 504' "$tmp/err" 2>/dev/null; then code=503; fi
else
  echo "FLUXGATE_DL_FAIL reason=no_tool"; fail 4
fi
if [ "$rc" -ne 0 ] || { [ "$code" != 000 ] && [ "$code" != 200 ]; }; then
  classify "$tmp/err" && fail 3
  case "$code" in 429|502|503|504) echo "FLUXGATE_ERR=DOWNLOAD_BUSY http=$code"; fail 3;; esac
  echo "FLUXGATE_DL_FAIL rc=$rc http=$code"; fail 4
fi
got=$(sum "$tmp/a")
if [ "$got" != "$expected" ]; then rm -rf "$tmp"; echo "FLUXGATE_ERR=NODE_CHECKSUM_MISMATCH got=$got"; exit 5; fi
${installTail(version4, platform2, format, expected)}`;
}
function nodeReceiveCommand(version4) {
  return assertVersion(version4), `/bin/sh -c 'echo FLUXGATE_READY; umask 077; mkdir -p "$HOME/.fluxgate/remote/node" && exec cat > "$HOME/.fluxgate/remote/node/.upload-${version4}.tmp"'`;
}
function nodeArchiveFinishScript(version4, platform2, format, expected) {
  return assertVersion(version4), assertPlatform(platform2), assertFormat(format), assertSha(expected), `${header4("node_upload_archive")}${prologue(version4, ".partial.$$")}up="$base/.upload-${version4}.tmp"
[ -f "$up" ] || { echo FLUXGATE_ERR=SERVER_NOT_RUNNABLE; exit 3; }
got=$(sum "$up")
if [ "$got" != ${expected} ]; then rm -f "$up"; echo "FLUXGATE_ERR=NODE_CHECKSUM_MISMATCH got=$got"; exit 5; fi
rm -rf "$tmp"
mkdir "$tmp" 2>/dev/null || { rm -f "$up"; echo FLUXGATE_ERR=ENOSPC; exit 3; }
mv -f "$up" "$tmp/a" || { rm -f "$up"; echo FLUXGATE_ERR=SERVER_NOT_RUNNABLE; fail 3; }
${installTail(version4, platform2, format, expected)}`;
}
function nodeBinaryFinishScript(version4, platform2, archive, binarySha) {
  assertVersion(version4), assertPlatform(platform2), assertSha(archive.sha256), assertSha(binarySha);
  let top = nodeTopDir(version4, platform2);
  return `${header4("node_upload_binary")}${prologue(version4, ".partial.$$")}up="$base/.upload-${version4}.tmp"
[ -f "$up" ] || { echo FLUXGATE_ERR=SERVER_NOT_RUNNABLE; exit 3; }
got=$(sum "$up")
if [ "$got" != ${binarySha} ]; then rm -f "$up"; echo "FLUXGATE_ERR=NODE_CHECKSUM_MISMATCH got=$got"; exit 5; fi
rm -rf "$tmp"
mkdir -p "$tmp/x/${top}/bin" 2>/dev/null || { rm -f "$up"; echo FLUXGATE_ERR=ENOSPC; exit 3; }
mv -f "$up" "$tmp/x/${top}/bin/node" && chmod 700 "$tmp/x/${top}/bin/node" || { rm -f "$up"; echo FLUXGATE_ERR=SERVER_NOT_RUNNABLE; fail 3; }
printf 'version=%s\\nplatform=%s\\narchive=%s\\narchive_sha256=%s\\nsha256=%s\\n' ${version4} ${platform2} ${shQuote(archive.file)} ${archive.sha256} ${binarySha} > "$tmp/x/${top}/.fluxgate-node" || { echo FLUXGATE_ERR=ENOSPC; fail 3; }
place "$tmp/x/${top}"
echo "FLUXGATE_NODE_SUM=${binarySha}"
echo FLUXGATE_NODE_INSTALLED
`;
}
function nodeUploadCleanupScript(version4) {
  return assertVersion(version4), `${header4("node_upload_cleanup")}rm -f "$HOME/.fluxgate/remote/node/.upload-${version4}.tmp"
echo FLUXGATE_CLEANED
`;
}
function nodeLockScript(version4) {
  return assertVersion(version4), `${header4("node_lock")}base="$HOME/.fluxgate/remote/node"
mkdir -p "$base" 2>/dev/null || { echo FLUXGATE_ERR=SERVER_NOT_RUNNABLE; exit 3; }
lock="$base/.lock-${version4}"
find "$lock" -maxdepth 0 -mmin +15 -exec rmdir {} \\; 2>/dev/null
if mkdir "$lock" 2>/dev/null; then echo FLUXGATE_LOCK_OK; else echo FLUXGATE_LOCK_BUSY; fi
`;
}
function nodeUnlockScript(version4) {
  return assertVersion(version4), `${header4("node_unlock")}rmdir "$HOME/.fluxgate/remote/node/.lock-${version4}" 2>/dev/null
echo FLUXGATE_UNLOCKED
`;
}
function nodeVerifyScript(version4) {
  return assertVersion(version4), `${header4("node_verify")}out=$("$HOME/.fluxgate/remote/node/${version4}/bin/node" --version 2>&1)
rc=$?
echo "FLUXGATE_RC=$rc"
printf '%s\\n' "$out" | head -n 3 | sed 's/^/FLUXGATE_OUT=/'
`;
}
function nodeLinkScript(version4) {
  return assertVersion(version4), `${header4("node_link")}umask 077
base="$HOME/.fluxgate/remote"
mkdir -p "$base/runtime" 2>/dev/null || { echo FLUXGATE_ERR=SERVER_NOT_RUNNABLE; exit 3; }
chmod 700 "$base/runtime" 2>/dev/null
l="$base/runtime/node"
if [ -e "$l" ] && [ ! -L "$l" ]; then echo FLUXGATE_ERR=NODE_RUNTIME_PATH_TAKEN; exit 0; fi
if [ -L "$l" ]; then case "$(readlink "$l")" in "$base/node/"*) ;; *) echo FLUXGATE_ERR=NODE_RUNTIME_PATH_TAKEN; exit 0;; esac; fi
ln -sfn "$base/node/${version4}" "$l" 2>/dev/null || { echo FLUXGATE_ERR=SERVER_NOT_RUNNABLE; exit 3; }
[ "$(readlink "$l")" = "$base/node/${version4}" ] || { echo FLUXGATE_ERR=SERVER_NOT_RUNNABLE; exit 3; }
echo FLUXGATE_NODE_LINKED
`;
}
function sha2564(buf) {
  return createHash32("sha256").update(buf).digest("hex");
}
async function defaultFetch2(url2, opts) {
  let res = await fetch(url2, { redirect: "follow" });
  if (res.status === 429 || res.status === 502 || res.status === 503 || res.status === 504) throw new BusyError(`source answered ${res.status}`);
  if (!res.ok || !res.body) throw new Error(`source answered ${res.status}`);
  if (Number(res.headers.get("content-length") ?? "0") > opts.maxBytes) throw new Error("archive larger than allowed");
  let chunks = [], total2 = 0;
  for await (let chunk2 of res.body) {
    if (total2 += chunk2.length, total2 > opts.maxBytes) throw new Error("archive larger than allowed");
    chunks.push(Buffer.from(chunk2));
  }
  return Buffer.concat(chunks);
}
function ensureRemoteNodeRuntime(opts) {
  return new NodeRuntimeInstaller(opts).ensure();
}
let SHA256_FN, CLASSIFY_FN2, NODE_UNLINK_SCRIPT, BusyError, NodeRuntimeInstaller;






    SHA256_FN = `sum() { if command -v sha256sum >/dev/null 2>&1; then sha256sum "$1" | awk '{print $1}'; else shasum -a 256 "$1" | awk '{print $1}'; fi; }`, CLASSIFY_FN2 = `classify() { if grep -qi 'quota exceeded' "$1" 2>/dev/null; then echo FLUXGATE_ERR=EDQUOT; return 0; fi; if grep -qi 'no space left' "$1" 2>/dev/null; then echo FLUXGATE_ERR=ENOSPC; return 0; fi; return 1; }`;
    NODE_UNLINK_SCRIPT = `${header4("node_unlink")}base="$HOME/.fluxgate/remote"
l="$base/runtime/node"
if [ -L "$l" ]; then
  case "$(readlink "$l")" in "$base/node/"*) rm -f "$l" && echo FLUXGATE_NODE_UNLINKED;; *) echo FLUXGATE_NODE_LINK_OTHER;; esac
else
  echo FLUXGATE_NODE_NO_LINK
fi
`;
    BusyError = class extends Error {
    };
    NodeRuntimeInstaller = class {
      o;
      m;
      constructor(opts) {
        this.o = { maxBusyRetries: 2, verifyTimeoutMs: 3e4, lockPolls: 12, lockPollMs: 5e3, ...opts }, this.m = opts.manifest ?? PINNED_NODE;
      }
      progress(p) {
        this.o.onProgress?.(p);
      }
      sleep(ms2) {
        return this.o.sleep ? this.o.sleep(ms2) : new Promise((r) => setTimeout(r, ms2));
      }
      err(hint, message, detail, res) {
        let tail2 = res ? `${res.stderr}
${res.stdout.replace(/^FLUXGATE_READY$/m, "")}`.trim().slice(-400) : "", parts = [`host ${this.o.host}`, detail, tail2 || null].filter(Boolean);
        return new WorkbenchError("ENGINE_START_FAILED", message, { hint, detail: parts.join(" \xB7 ") });
      }
      async exec(script, opts = {}) {
        return this.o.transport.exec(opts.command ?? "/bin/sh -s", { stdin: opts.stdin ?? script, timeoutMs: opts.timeoutMs ?? 20 * 6e4, phase: "prepare_remote" });
      }
      /** Run one of our scripts; throw for FLUXGATE_ERR markers other than the ones the caller handles. */
      async run(script, opts = {}) {
        let res = await this.exec(script, opts);
        if (!/^FLUXGATE_READY$/m.test(res.stdout)) throw this.err("ssh_shell_broken", "remote shell did not run our script", null, res);
        let marker40 = /^FLUXGATE_ERR=([A-Z_]+)(?:[ \t]+(.*))?$/m.exec(res.stdout);
        if (marker40) {
          let [, code, info2] = marker40;
          throw code === "ENOSPC" || code === "EDQUOT" ? this.err("ssh_enospc", `remote disk full while preparing Node.js (${code})`, "folder ~/.fluxgate/remote/node", res) : code === "NODE_CHECKSUM_MISMATCH" ? this.err("ssh_node_checksum_mismatch", "downloaded Node.js does not match the pinned checksum; the file was deleted", info2 ?? null, res) : code === "NODE_RUNTIME_PATH_TAKEN" ? this.err("ssh_node_runtime_path_taken", "~/.fluxgate/remote/runtime/node is not ours; it was left untouched", null, res) : code === "DOWNLOAD_BUSY" ? new BusyError(info2 ?? "busy") : this.err("ssh_node_folder_not_writable", `remote reported ${code}`, "folder ~/.fluxgate/remote/node", res);
        }
        return res;
      }
      async probe() {
        this.progress({ step: "probe" });
        let res = await this.exec(nodeProbeScript(this.m.version), { timeoutMs: 6e4 });
        if (!/^FLUXGATE_READY$/m.test(res.stdout)) throw this.err("ssh_shell_broken", "remote shell did not run our script", null, res);
        let probe = parseNodeProbe(res.stdout);
        if (!probe.complete) throw this.err("ssh_shell_broken", "the Node.js probe stopped early", null, res);
        return probe;
      }
      async ensure() {
        let problems = validateNodeManifest(this.m);
        if (problems.length) throw new WorkbenchError("INTERNAL", `invalid node manifest: ${problems.join("; ")}`);
        let probe = await this.probe(), plan = planNodeRuntime(probe, this.m), version4 = this.m.version, ours = `~/.fluxgate/remote/node/${version4}/bin/node`;
        switch (plan.action) {
          case "system":
            return probe.runtimeLink === "ours" && await this.run(NODE_UNLINK_SCRIPT), this.progress({ step: "done" }), { source: "system", version: plan.version, path: plan.path, platform: null, format: null };
          case "runtime_present":
            return this.progress({ step: "done" }), { source: "runtime_present", version: plan.version, path: "~/.fluxgate/remote/runtime/node/bin/node", platform: null, format: null };
          case "unsupported":
            throw this.err(plan.hint, "no Node.js runtime for the remote helper", plan.detail);
          case "existing":
            return await this.link(version4), this.progress({ step: "done" }), { source: "existing", version: version4, path: ours, platform: plan.platform, format: null };
          case "install":
            break;
        }
        if (probe.freeBytes !== null && probe.freeBytes < NODE_REQUIRED_BYTES)
          throw this.err("ssh_enospc", "not enough free space in the home directory for Node.js", `free ${probe.freeBytes} bytes, needs about ${NODE_REQUIRED_BYTES}`);
        let { platform: platform2, format } = plan;
        await this.lock(version4);
        let source, usedFormat = format;
        try {
          let artifact = this.m.artifacts[platform2][format];
          if (plan.remoteDownload && await this.remoteDownload(platform2, format, artifact))
            source = "remote_download";
          else if (plan.remoteExtract) {
            let archive = await this.localDownload(platform2, format);
            await this.upload(version4, archive), await this.run(nodeArchiveFinishScript(version4, platform2, format, artifact.sha256)), source = "upload_archive";
          } else {
            usedFormat = "tar.gz";
            let gz2 = this.m.artifacts[platform2]["tar.gz"], archive = await this.localDownload(platform2, "tar.gz"), binary = extractFromTgz(archive, `${nodeTopDir(version4, platform2)}/bin/node`, 512 * 1024 ** 2);
            if (!binary) throw this.err("ssh_node_checksum_mismatch", "the verified Node.js archive did not contain bin/node", null);
            await this.upload(version4, binary), await this.run(nodeBinaryFinishScript(version4, platform2, gz2, sha2564(binary))), source = "upload_binary";
          }
          await this.verifyRun(version4, probe), await this.link(version4);
        } finally {
          await this.run(nodeUnlockScript(version4)).catch(() => {
          });
        }
        return this.progress({ step: "done" }), { source, version: version4, path: ours, platform: platform2, format: usedFormat };
      }
      async lock(version4) {
        this.progress({ step: "lock" });
        for (let i = 0; i <= this.o.lockPolls; i++) {
          let res = await this.run(nodeLockScript(version4));
          if (/^FLUXGATE_LOCK_OK$/m.test(res.stdout)) return;
          i < this.o.lockPolls && await this.sleep(this.o.lockPollMs);
        }
        throw this.err("ssh_node_install_busy", "another Node.js install is still running on this machine", null);
      }
      backoff(attempt) {
        let table = this.o.busyBackoffMs ?? [1e4, 3e4, 6e4];
        return table[Math.min(attempt - 1, table.length - 1)];
      }
      urls(artifact) {
        return this.m.sources.filter((s) => isApprovedSourceBase(s.base)).map((s) => ({ id: s.id, url: nodeArchiveUrl(s, this.m.version, artifact) }));
      }
      /** true = installed; false = the remote machine cannot download from any approved source. */
      async remoteDownload(platform2, format, artifact) {
        let max3 = 1 + this.o.maxBusyRetries;
        for (let { id, url: url2 } of this.urls(artifact))
          for (let attempt = 1; attempt <= max3; attempt++) {
            this.progress({ step: "remote_download", attempt, maxAttempts: max3, source: id });
            try {
              let res = await this.run(nodeDownloadScript(this.m.version, platform2, format, url2, artifact.sha256, artifact.sizeBytes ?? NODE_MAX_ARCHIVE_BYTES));
              if (/^FLUXGATE_NODE_INSTALLED$/m.test(res.stdout)) return !0;
              break;
            } catch (err) {
              if (err instanceof BusyError) {
                if (attempt < max3) {
                  await this.sleep(this.backoff(attempt));
                  continue;
                }
                break;
              }
              throw err;
            }
          }
        return !1;
      }
      /** Download on this computer from the approved sources; verified before it is cached or used. */
      async localDownload(platform2, format) {
        let artifact = this.m.artifacts[platform2][format], cacheFile = path99.join(this.o.cacheDir, "ssh-node", this.m.version, artifact.file);
        try {
          let cached3 = fs81.readFileSync(cacheFile);
          if (sha2564(cached3) === artifact.sha256) return cached3;
        } catch {
        }
        let fetchLocal = this.o.fetchLocal ?? defaultFetch2, maxBytes = artifact.sizeBytes ?? NODE_MAX_ARCHIVE_BYTES, max3 = 1 + this.o.maxBusyRetries, busy = !1;
        for (let { id, url: url2 } of this.urls(artifact))
          for (let attempt = 1; attempt <= max3; attempt++) {
            this.progress({ step: "local_download", attempt, maxAttempts: max3, source: id });
            let data;
            try {
              data = await fetchLocal(url2, { maxBytes });
            } catch (err) {
              if (err instanceof BusyError || /\b(429|502|503|504)\b/.test(String(err?.message))) {
                if (busy = !0, attempt < max3) {
                  await this.sleep(this.backoff(attempt));
                  continue;
                }
                break;
              }
              busy = !1;
              break;
            }
            let got2 = sha2564(data), sizeOk = artifact.sizeBytes == null || data.length === artifact.sizeBytes;
            if (got2 !== artifact.sha256 || !sizeOk || data.length > maxBytes)
              throw this.err("ssh_node_checksum_mismatch", "downloaded Node.js does not match the pinned checksum; the file was deleted", `source ${id} got ${got2} (this computer)`);
            return this.cache(cacheFile, data), data;
          }
        throw busy ? this.err("ssh_node_download_busy", "the Node.js download sources are busy", `attempts ${max3} per source`) : this.err("ssh_node_download_failed", "neither the remote machine nor this computer could download Node.js", this.m.sources.map((s) => s.id).join(", "));
      }
      cache(file4, data) {
        try {
          fs81.mkdirSync(path99.dirname(file4), { recursive: !0 }), (this.o.writeLocal ?? ((f, d) => fs81.writeFileSync(f, d, { mode: 384 })))(file4, data);
        } catch (err) {
          let code = err.code;
          throw code === "ENOSPC" || code === "EDQUOT" ? this.err("ssh_node_local_no_space", `couldn't prepare Node.js on this computer (${code})`, `folder ${path99.dirname(file4)}`) : err;
        }
      }
      async upload(version4, data) {
        this.progress({ step: "upload" });
        let res = await this.exec("", { command: nodeReceiveCommand(version4), stdin: data, timeoutMs: 30 * 6e4 });
        if (res.exitCode !== 0 || !/^FLUXGATE_READY$/m.test(res.stdout)) {
          await this.run(nodeUploadCleanupScript(version4)).catch(() => {
          });
          let text9 = `${res.stderr}
${res.stdout}`;
          throw /No space left on device|Disk quota exceeded/i.test(text9) ? this.err("ssh_enospc", "remote disk full during the Node.js upload", null, res) : this.err("ssh_node_upload_failed", "Node.js upload failed", null, res);
        }
      }
      async verifyRun(version4, probe) {
        this.progress({ step: "verify_run" });
        let res = await this.run(nodeVerifyScript(version4), { timeoutMs: this.o.verifyTimeoutMs }), out2 = [...res.stdout.matchAll(/^FLUXGATE_OUT=(.*)$/gm)].map((m) => m[1]).join(`
`).trim(), rc2 = Number(/^FLUXGATE_RC=(\d+)$/m.exec(res.stdout)?.[1] ?? "-1");
        if (res.timedOut || res.exitCode === null || rc2 !== 0 || out2 !== `v${version4}`) {
          let env2 = probe.os === "darwin" ? `macOS ${probe.macosVersion ?? "?"}` : probe.glibcVersion ? `glibc ${probe.glibcVersion.join(".")}` : probe.rawOs;
          throw this.err("ssh_node_run_failed", "the installed Node.js does not run on this machine", `${env2}; rc ${rc2}; ${out2.slice(0, 200)}`, res);
        }
      }
      async link(version4) {
        this.progress({ step: "link" });
        let res = await this.run(nodeLinkScript(version4));
        if (!/^FLUXGATE_NODE_LINKED$/m.test(res.stdout)) throw this.err("ssh_node_folder_not_writable", "could not point the helper at Node.js", null, res);
      }
    };

export { BusyError, CLASSIFY_FN2, NODE_UNLINK_SCRIPT, NodeRuntimeInstaller, SHA256_FN, assertFormat, assertPlatform, assertSha, assertVersion, defaultFetch2, ensureRemoteNodeRuntime, header4, installTail, major5, nodeArchiveFinishScript, nodeBinaryFinishScript, nodeDownloadScript, nodeLinkScript, nodeLockScript, nodePlatformFor, nodeProbeScript, nodeReceiveCommand, nodeUnlockScript, nodeUploadCleanupScript, nodeVerifyScript, parseNodeProbe, placeFn, planNodeRuntime, prologue, sha2564 };
