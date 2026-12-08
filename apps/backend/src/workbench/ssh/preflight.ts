// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { markerCode } from "./classify";
import { SshFailure, stderrDetail } from "./errors";

function parsePreflight(stdout) {
  let kv2 = {};
  for (let m of stdout.matchAll(/^FLUXGATE_PF ([a-z_0-9]+)=(.*)$/gm)) kv2[m[1]] = m[2].trim();
  let rawOs = kv2.os ?? "", rawArch = kv2.arch ?? "", os19 = rawOs === "Linux" ? "linux" : rawOs === "Darwin" ? "darwin" : /MINGW|MSYS|CYGWIN|Windows/i.test(rawOs) ? "windows" : "unknown", arch = /^(x86_64|amd64)$/i.test(rawArch) ? "x64" : /^(aarch64|arm64|armv8.*)$/i.test(rawArch) ? "arm64" : "unsupported", libc = os19 !== "linux" ? "none" : kv2.libc === "musl" ? "musl" : kv2.libc === "glibc" ? "glibc" : "unknown", gm2 = /^(\d+)\.(\d+)$/.exec(kv2.glibc ?? ""), glibcVersion = gm2 ? [Number(gm2[1]), Number(gm2[2])] : null, kb2 = (v10) => v10 && /^\d+$/.test(v10) ? Number(v10) * 1024 : null, platform2 = null;
  return arch !== "unsupported" && (os19 === "darwin" && (platform2 = `darwin-${arch}`), os19 === "linux" && libc === "glibc" && (platform2 = `linux-${arch}`), os19 === "linux" && libc === "musl" && (platform2 = `linux-${arch}-musl`)), {
    os: os19,
    arch,
    rawOs,
    rawArch,
    libc,
    glibcVersion,
    home: kv2.home ?? "",
    shell: kv2.shell ?? "",
    freeBytes: kb2(kv2.free_kb),
    tmpFreeBytes: kb2(kv2.tmp_free_kb),
    mkdirOk: kv2.mkdir === "ok",
    exec: kv2.exec ?? "unknown",
    noexecMount: kv2.noexec_mount === "1",
    tools: { curl: kv2.curl === "1", wget: kv2.wget === "1", tar: kv2.tar === "1", sha256: kv2.sha256 === "1" },
    platform: platform2,
    requiredBytes: REQUIRED_BYTES,
    complete: /^FLUXGATE_PF_END$/m.test(stdout),
    nodeVersion: /^\d+\.\d+\.\d+$/.test(kv2.node ?? "") ? kv2.node : null,
    xz: kv2.xz === "1"
  };
}
function fail5(code, message, host, params = {}, detail = null, side2) {
  return new SshFailure(code, message, { params: { host, ...params }, detail, side: side2 });
}
function evaluatePreflight(r, host) {
  if (r.os === "windows") return fail5("UNSUPPORTED_OS", "windows remote machines are handled by the remote helper", host, { os: r.rawOs || "Windows" });
  if (r.os === "unknown") return fail5("UNSUPPORTED_OS", `unsupported remote os ${r.rawOs || "?"}`, host, { os: r.rawOs || "?" });
  if (r.arch === "unsupported") return fail5("UNSUPPORTED_ARCH", `unsupported processor ${r.rawArch || "?"}`, host, { arch: r.rawArch || "?" });
  if (r.os === "linux") {
    if (r.libc === "unknown") return fail5("LIBC_UNSUPPORTED", "could not identify the C library", host, { libc: "unknown" });
    if (r.libc === "glibc" && r.glibcVersion) {
      let [maj, min3] = r.glibcVersion;
      if (maj < MIN_GLIBC[0] || maj === MIN_GLIBC[0] && min3 < MIN_GLIBC[1])
        return fail5("LIBC_UNSUPPORTED", `glibc ${maj}.${min3} is older than 2.17`, host, { libc: `glibc ${maj}.${min3}` });
    }
  }
  return !r.mkdirOk || r.exec === "nowrite" ? fail5("SERVER_NOT_RUNNABLE", "cannot create our folder in the home directory", host, { folder: REMOTE_BASE }) : r.exec !== "ok" ? fail5("SETUP_DIR_NOEXEC", "programs cannot run from our folder", host, { folder: REMOTE_BASE, noexecMount: r.noexecMount ? 1 : 0 }) : r.freeBytes !== null && r.freeBytes < HARD_MIN_BYTES ? fail5("ENOSPC", "not enough free space in the home directory", host, { freeBytes: r.freeBytes, requiredBytes: REQUIRED_BYTES }, null, "remote") : null;
}
async function runPreflight(transport, host) {
  let res = await transport.exec("/bin/sh -s", { stdin: PREFLIGHT_SCRIPT, timeoutMs: 6e4, phase: "command" }), marker40 = markerCode(res.stdout);
  if (marker40) throw new SshFailure(marker40.code, `remote reported ${marker40.code}`, { params: { host }, detail: stderrDetail(res.stderr) });
  if (!/^FLUXGATE_READY$/m.test(res.stdout))
    throw /is not recognized as an internal or external command|The system cannot find the path specified/i.test(res.stderr) ? fail5("UNSUPPORTED_OS", "windows remote machines are handled by the remote helper", host, { os: "Windows" }, stderrDetail(res.stderr)) : fail5("SHELL_BROKEN", "the remote login shell did not run our command", host, { exitCode: res.exitCode ?? -1 }, stderrDetail(res.stderr));
  let report = parsePreflight(res.stdout);
  if (!report.complete) throw fail5("SHELL_BROKEN", "the preflight script stopped early", host, {}, stderrDetail(res.stderr));
  return report;
}
let REMOTE_BASE, REQUIRED_BYTES, HARD_MIN_BYTES, MIN_GLIBC, PREFLIGHT_SCRIPT;


    REMOTE_BASE = "~/.fluxgate/remote", REQUIRED_BYTES = 1024 ** 3, HARD_MIN_BYTES = 512 * 1024 ** 2, MIN_GLIBC = [2, 17], PREFLIGHT_SCRIPT = `echo FLUXGATE_READY
set +e
umask 077
os=$(uname -s 2>/dev/null)
arch=$(uname -m 2>/dev/null)
echo "FLUXGATE_PF os=$os"
echo "FLUXGATE_PF arch=$arch"
echo "FLUXGATE_PF shell=\${SHELL:-}"
echo "FLUXGATE_PF home=$HOME"
if [ "$os" = Linux ]; then
  if ls /lib/ld-musl-* >/dev/null 2>&1 || (ldd --version 2>&1 | grep -qi musl); then
    echo "FLUXGATE_PF libc=musl"
  else
    v=$(ldd --version 2>/dev/null | head -n 1 | sed -n 's/.* \\([0-9][0-9]*\\.[0-9][0-9]*\\).*/\\1/p')
    echo "FLUXGATE_PF libc=glibc"
    echo "FLUXGATE_PF glibc=$v"
  fi
fi
base="$HOME/.fluxgate/remote"
if mkdir -p "$base" 2>/dev/null; then echo "FLUXGATE_PF mkdir=ok"; else echo "FLUXGATE_PF mkdir=fail"; fi
df -Pk "$base" 2>/dev/null | awk 'NR==2 {print "FLUXGATE_PF free_kb=" $4}'
df -Pk /tmp 2>/dev/null | awk 'NR==2 {print "FLUXGATE_PF tmp_free_kb=" $4}'
t="$base/.exec-check-$$"
if printf '#!/bin/sh\\necho FLUXGATE_EXEC_OK\\n' > "$t" 2>/dev/null; then
  chmod 700 "$t" 2>/dev/null
  r=$("$t" 2>&1)
  case "$r" in *FLUXGATE_EXEC_OK*) echo "FLUXGATE_PF exec=ok";; *) echo "FLUXGATE_PF exec=fail";; esac
  rm -f "$t"
else
  echo "FLUXGATE_PF exec=nowrite"
fi
mp=$(df -P "$base" 2>/dev/null | awk 'NR==2 {print $6}')
if [ -n "$mp" ] && mount 2>/dev/null | grep " on $mp " | grep -q noexec; then echo "FLUXGATE_PF noexec_mount=1"; fi
command -v curl >/dev/null 2>&1 && echo "FLUXGATE_PF curl=1"
command -v wget >/dev/null 2>&1 && echo "FLUXGATE_PF wget=1"
command -v tar >/dev/null 2>&1 && echo "FLUXGATE_PF tar=1"
if command -v sha256sum >/dev/null 2>&1 || command -v shasum >/dev/null 2>&1; then echo "FLUXGATE_PF sha256=1"; fi
command -v xz >/dev/null 2>&1 && echo "FLUXGATE_PF xz=1"
n=$(command -v node 2>/dev/null); [ -n "$n" ] && echo "FLUXGATE_PF node=$("$n" -e 'process.stdout.write(process.versions.node)' 2>/dev/null)"
echo FLUXGATE_PF_END
`;

export { HARD_MIN_BYTES, MIN_GLIBC, PREFLIGHT_SCRIPT, REMOTE_BASE, REQUIRED_BYTES, evaluatePreflight, fail5, parsePreflight, runPreflight };
