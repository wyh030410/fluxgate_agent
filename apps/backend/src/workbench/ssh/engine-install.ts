// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { markerCode } from "./classify";
import { PINNED_ENGINE, isValidSha256, isValidVersion, remoteEngineDir, tarballUrl } from "./engine-manifest";
import { SshFailure, isSshFailure, stderrDetail } from "./errors";
import { shPath, shQuote } from "./ssh-args";
import { extractFromTgz } from "./tgz";

import { createHash as createHash17 } from "node:crypto";
import fs35 from "node:fs";
import path41 from "node:path";
function header(tag) {
  return `# FLUXGATE_SCRIPT=${tag}
echo FLUXGATE_READY
`;
}
function checkScript(dir) {
  return `${header("check")}dir=${shPath(dir)}
sum() { ${SHA256_CMD}; }
if [ -f "$dir/claude" ]; then echo "FLUXGATE_SUM=$(sum "$dir/claude")"; else echo FLUXGATE_ABSENT; fi
`;
}
function lockScript(version4) {
  return `${header("lock")}base="$HOME/.fluxgate/remote/engine"
mkdir -p "$base" 2>/dev/null || { echo FLUXGATE_ERR=SERVER_NOT_RUNNABLE; exit 3; }
lock="$base/.lock-${version4}"
find "$lock" -maxdepth 0 -mmin +15 -exec rmdir {} \\; 2>/dev/null
if mkdir "$lock" 2>/dev/null; then echo FLUXGATE_LOCK_OK; else echo FLUXGATE_LOCK_BUSY; fi
`;
}
function unlockScript(version4) {
  return `${header("unlock")}rmdir "$HOME/.fluxgate/remote/engine/.lock-${version4}" 2>/dev/null
echo FLUXGATE_UNLOCKED
`;
}
function downloadScript(dir, url2, file4, expected) {
  return `${header("download")}umask 077
dir=${shPath(dir)}
url=${shQuote(url2)}
expected=${expected}
sum() { ${SHA256_CMD}; }
${CLASSIFY_FN}
mkdir -p "$dir" 2>/dev/null || { echo FLUXGATE_ERR=SERVER_NOT_RUNNABLE; exit 3; }
tmp="$dir/.partial.$$"
rm -rf "$tmp"
mkdir "$tmp" 2>/dev/null || { echo FLUXGATE_ERR=ENOSPC; exit 3; }
fail() { rm -rf "$tmp"; exit "$1"; }
code=000
rc=0
if command -v curl >/dev/null 2>&1; then
  code=$(curl -sS -L --connect-timeout 20 --max-time 900 -o "$tmp/pkg.tgz" -w '%{http_code}' "$url" 2>"$tmp/err") || rc=$?
elif command -v wget >/dev/null 2>&1; then
  wget -q -T 60 -O "$tmp/pkg.tgz" "$url" 2>"$tmp/err" || rc=$?
  if grep -q ' 429\\| 502\\| 503\\| 504' "$tmp/err" 2>/dev/null; then code=503; fi
else
  echo "FLUXGATE_DL_FAIL reason=no_tool"; fail 4
fi
if [ "$rc" -ne 0 ] || { [ "$code" != 000 ] && [ "$code" != 200 ]; }; then
  classify "$tmp/err" && fail 3
  case "$code" in 429|502|503|504) echo "FLUXGATE_ERR=DOWNLOAD_BUSY http=$code"; fail 3;; esac
  echo "FLUXGATE_DL_FAIL rc=$rc http=$code"; fail 4
fi
tar -xzf "$tmp/pkg.tgz" -C "$tmp" ${shQuote(file4)} 2>"$tmp/err" || { classify "$tmp/err" && fail 3; echo "FLUXGATE_DL_FAIL reason=extract"; fail 4; }
got=$(sum "$tmp/${file4}")
if [ "$got" != "$expected" ]; then echo "FLUXGATE_ERR=ENGINE_CHECKSUM_MISMATCH got=$got"; fail 5; fi
chmod 700 "$tmp/${file4}" && mv -f "$tmp/${file4}" "$dir/claude.new" 2>"$tmp/err" && mv -f "$dir/claude.new" "$dir/claude" 2>>"$tmp/err" || { classify "$tmp/err" && fail 3; echo FLUXGATE_ERR=SERVER_NOT_RUNNABLE; fail 3; }
rm -rf "$tmp"
echo FLUXGATE_INSTALLED
`;
}
function uploadReceiveCommand(version4) {
  return `/bin/sh -c 'echo FLUXGATE_READY; umask 077; mkdir -p "$HOME/.fluxgate/remote/engine/${version4}" && exec cat > "$HOME/.fluxgate/remote/engine/${version4}/.upload.tmp"'`;
}
function uploadFinishScript(dir, expected) {
  return `${header("upload_finish")}dir=${shPath(dir)}
expected=${expected}
sum() { ${SHA256_CMD}; }
tmp="$dir/.upload.tmp"
[ -f "$tmp" ] || { echo FLUXGATE_ERR=SERVER_NOT_RUNNABLE; exit 3; }
got=$(sum "$tmp")
if [ "$got" != "$expected" ]; then rm -f "$tmp"; echo "FLUXGATE_ERR=ENGINE_CHECKSUM_MISMATCH got=$got"; exit 5; fi
chmod 700 "$tmp" && mv -f "$tmp" "$dir/claude" || { rm -f "$tmp"; echo FLUXGATE_ERR=SERVER_NOT_RUNNABLE; exit 3; }
echo FLUXGATE_INSTALLED
`;
}
function uploadCleanupScript(dir) {
  return `${header("upload_cleanup")}rm -f ${shPath(dir)}/.upload.tmp
echo FLUXGATE_CLEANED
`;
}
function verifyScript(dir) {
  return `${header("verify")}dir=${shPath(dir)}
out=$(DISABLE_AUTOUPDATER=1 DISABLE_UPDATES=1 CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC=1 "$dir/claude" --version 2>&1)
rc=$?
echo "FLUXGATE_RC=$rc"
printf '%s\\n' "$out" | head -n 3 | sed 's/^/FLUXGATE_OUT=/'
`;
}
function remoteCheckCommand(version4) {
  return `${remoteEngineDir(version4)}/claude --version`;
}
function sha2562(buf) {
  return createHash17("sha256").update(buf).digest("hex");
}
function defaultFetch(url2) {
  return fetch(url2).then(async (res) => {
    if (res.status === 429 || res.status === 502 || res.status === 503 || res.status === 504)
      throw new SshFailure("DOWNLOAD_BUSY", `source answered ${res.status}`, { params: { http: res.status }, side: "local" });
    if (!res.ok) throw new SshFailure("ENGINE_DOWNLOAD_FAILED", `source answered ${res.status}`, { params: { http: res.status } });
    return Buffer.from(await res.arrayBuffer());
  });
}
function prepareRemoteEngine(opts) {
  return new EngineInstaller(opts).prepare();
}
let SHA256_CMD, CLASSIFY_FN, EngineInstaller;





    SHA256_CMD = `if command -v sha256sum >/dev/null 2>&1; then sha256sum "$1" | awk '{print $1}'; else shasum -a 256 "$1" | awk '{print $1}'; fi`;
    CLASSIFY_FN = `classify() { if grep -qi 'quota exceeded' "$1" 2>/dev/null; then echo FLUXGATE_ERR=EDQUOT; return 0; fi; if grep -qi 'no space left' "$1" 2>/dev/null; then echo FLUXGATE_ERR=ENOSPC; return 0; fi; return 1; }`;
    EngineInstaller = class {
      o;
      manifest;
      constructor(opts) {
        this.o = { maxBusyRetries: 2, verifyTimeoutMs: 6e4, lockPolls: 12, lockPollMs: 5e3, ...opts }, this.manifest = opts.manifest ?? PINNED_ENGINE;
      }
      progress(p) {
        this.o.onProgress?.(p);
      }
      sleep(ms2) {
        return this.o.sleep ? this.o.sleep(ms2) : new Promise((r) => setTimeout(r, ms2));
      }
      fail(code, message, res, params = {}, side2) {
        return new SshFailure(code, message, {
          params: { host: this.o.host, ...params },
          side: side2,
          detail: res ? stderrDetail(`${res.stderr}
${res.stdout.replace(/^FLUXGATE_READY$/m, "")}`) : null
        });
      }
      /** Run a script on stdin of `/bin/sh -s`; throw for a marker the script printed. */
      async run(script, opts = {}) {
        let res = await this.o.transport.exec("/bin/sh -s", { stdin: script, timeoutMs: opts.timeoutMs ?? 12e5, phase: "prepare_remote" });
        return this.checkMarkers(res);
      }
      checkMarkers(res) {
        if (!/^FLUXGATE_READY$/m.test(res.stdout)) throw this.fail("SHELL_BROKEN", "remote shell did not run our script", res);
        let marker40 = markerCode(res.stdout);
        if (marker40) {
          let params = {};
          for (let m of marker40.info.matchAll(/(\w+)=(\S+)/g)) params[m[1]] = m[2];
          throw marker40.code === "DOWNLOAD_BUSY" && params.http && (params.http = Number(params.http)), this.fail(marker40.code, `remote reported ${marker40.code}`, res, params, marker40.code === "ENOSPC" || marker40.code === "EDQUOT" ? "remote" : void 0);
        }
        return res;
      }
      async prepare() {
        let { report } = this.o, version4 = this.manifest.claudeCodeVersion;
        if (!isValidVersion(version4)) throw this.fail("ENGINE_NOT_PINNED", "invalid pinned version");
        let platform2 = report.platform, artifact = platform2 ? this.manifest.artifacts[platform2] : void 0;
        if (!platform2 || !artifact) throw this.fail("UNSUPPORTED_ARCH", "no engine build for this machine", void 0, { arch: report.rawArch });
        if (!isValidSha256(artifact.sha256)) throw this.fail("ENGINE_NOT_PINNED", `no pinned checksum for ${platform2}`, void 0, { platform: platform2 });
        let dir = remoteEngineDir(version4), expected = artifact.sha256;
        this.progress({ step: "check_existing" });
        let existing = await this.run(checkScript(dir));
        if (/^FLUXGATE_SUM=([0-9a-f]{64})$/m.exec(existing.stdout)?.[1] === expected) {
          let versionOutput = await this.verifyRun(dir, version4);
          return this.progress({ step: "done" }), { version: version4, platform: platform2, path: `${dir}/claude`, source: "existing", sha256: expected, versionOutput };
        }
        await this.lock(version4);
        try {
          let source = "remote_download";
          if (!await this.remoteDownload(dir, artifact, expected)) {
            source = "upload";
            let binary = await this.localDownload(artifact, expected, version4, platform2);
            await this.upload(dir, version4, expected, binary);
          }
          let versionOutput = await this.verifyRun(dir, version4);
          return this.progress({ step: "done" }), { version: version4, platform: platform2, path: `${dir}/claude`, source, sha256: expected, versionOutput };
        } finally {
          await this.run(unlockScript(version4)).catch(() => {
          });
        }
      }
      async upload(dir, version4, expected, binary) {
        this.progress({ step: "upload" });
        let res = await this.o.transport.exec(uploadReceiveCommand(version4), { stdin: binary, timeoutMs: 30 * 6e4, phase: "prepare_remote" });
        if (res.exitCode !== 0 || !/^FLUXGATE_READY$/m.test(res.stdout)) {
          await this.run(uploadCleanupScript(dir)).catch(() => {
          });
          let text9 = `${res.stderr}
${res.stdout}`;
          throw /Disk quota exceeded/i.test(text9) ? this.fail("EDQUOT", "remote quota exceeded during upload", res, {}, "remote") : /No space left on device/i.test(text9) ? this.fail("ENOSPC", "remote disk full during upload", res, {}, "remote") : /^FLUXGATE_READY$/m.test(res.stdout) ? this.fail("SERVER_NOT_RUNNABLE", "upload failed", res) : this.fail("SHELL_BROKEN", "remote shell did not run the upload receiver", res);
        }
        await this.run(uploadFinishScript(dir, expected));
      }
      async lock(version4) {
        this.progress({ step: "lock" });
        for (let i = 0; i <= this.o.lockPolls; i++) {
          let res = await this.run(lockScript(version4));
          if (/^FLUXGATE_LOCK_OK$/m.test(res.stdout)) return;
          i < this.o.lockPolls && await this.sleep(this.o.lockPollMs);
        }
        throw this.fail("SSH_FAILED", "another engine install is still running on this machine", void 0, { reason: "install_lock" });
      }
      /**
       * true = installed; false = the remote machine cannot download (no tool, source unreachable, or
       * still busy after the bounded retries): the caller downloads on this computer and uploads.
       * Throws on remote disk full / checksum mismatch.
       */
      async remoteDownload(dir, artifact, expected) {
        let t2 = this.o.report.tools;
        if (!(t2.curl || t2.wget) || !t2.tar || !t2.sha256) return !1;
        for (let source of this.manifest.sources) {
          let url2 = tarballUrl(source, artifact, this.manifest.sdkVersion), max3 = 1 + this.o.maxBusyRetries;
          for (let attempt = 1; attempt <= max3; attempt++) {
            this.progress({ step: "remote_download", attempt, maxAttempts: max3, source: source.id });
            try {
              let res = await this.run(downloadScript(dir, url2, artifact.file, expected));
              if (/^FLUXGATE_INSTALLED$/m.test(res.stdout)) return !0;
              break;
            } catch (err) {
              if (isSshFailure(err) && err.code === "DOWNLOAD_BUSY") {
                if (attempt < max3) {
                  await this.sleep(this.backoff(attempt));
                  continue;
                }
                break;
              }
              throw err;
            }
          }
        }
        return !1;
      }
      backoff(attempt) {
        let table = this.o.busyBackoffMs ?? [1e4, 3e4, 6e4];
        return table[Math.min(attempt - 1, table.length - 1)];
      }
      async localDownload(artifact, expected, version4, platform2) {
        let cacheFile = path41.join(this.o.cacheDir, "ssh-engine", version4, platform2, "claude");
        try {
          let cached3 = fs35.readFileSync(cacheFile);
          if (sha2562(cached3) === expected) return cached3;
        } catch {
        }
        let fetchLocal = this.o.fetchLocal ?? defaultFetch, lastBusy = null;
        for (let source of this.manifest.sources) {
          let url2 = tarballUrl(source, artifact, this.manifest.sdkVersion), max3 = 1 + this.o.maxBusyRetries;
          for (let attempt = 1; attempt <= max3; attempt++) {
            this.progress({ step: "local_download", attempt, maxAttempts: max3, source: source.id });
            let tgz;
            try {
              tgz = await fetchLocal(url2);
            } catch (err) {
              if (isSshFailure(err) && err.code === "DOWNLOAD_BUSY") {
                if (lastBusy = err, attempt < max3) {
                  await this.sleep(this.backoff(attempt));
                  continue;
                }
                break;
              }
              if (isSshFailure(err)) throw err;
              lastBusy = null;
              break;
            }
            let binary = extractFromTgz(tgz, artifact.file), sizeOk = !binary || artifact.sizeBytes == null || binary.length === artifact.sizeBytes;
            if (!binary || !sizeOk || sha2562(binary) !== expected)
              throw this.fail("ENGINE_CHECKSUM_MISMATCH", "downloaded engine does not match the pinned checksum", void 0, { got: binary ? sha2562(binary) : "unreadable" }, "local");
            return this.cache(cacheFile, binary), binary;
          }
        }
        throw lastBusy ? this.fail("DOWNLOAD_BUSY", "download source is busy", void 0, { attempts: 1 + this.o.maxBusyRetries }, "local") : this.fail("ENGINE_DOWNLOAD_FAILED", "neither the remote machine nor this computer could download the engine");
      }
      cache(file4, data) {
        try {
          fs35.mkdirSync(path41.dirname(file4), { recursive: !0 }), (this.o.writeLocal ?? ((f, d) => fs35.writeFileSync(f, d, { mode: 448 })))(file4, data);
        } catch (err) {
          let code = err.code;
          throw code === "ENOSPC" || code === "EDQUOT" ? this.fail(code, `couldn't prepare the deploy locally (${code})`, void 0, { folder: path41.dirname(file4) }, "local") : err;
        }
      }
      async verifyRun(dir, version4) {
        this.progress({ step: "verify_run" });
        let res = await this.run(verifyScript(dir), { timeoutMs: this.o.verifyTimeoutMs }), check3 = remoteCheckCommand(version4);
        if (res.timedOut || res.exitCode === null) {
          let f = this.fail("CLI_UNRESPONSIVE", "the engine did not answer --version in time", res, { seconds: Math.round(this.o.verifyTimeoutMs / 1e3) });
          throw f.commands = [{ label: "remote_check", command: check3 }, { label: "remote_log", command: "ls -la ~/.fluxgate/remote/run/" }], f;
        }
        let rc2 = Number(/^FLUXGATE_RC=(\d+)$/m.exec(res.stdout)?.[1] ?? "-1"), out2 = [...res.stdout.matchAll(/^FLUXGATE_OUT=(.*)$/gm)].map((m) => m[1]).join(`
`);
        if (rc2 === 126 || /permission denied|cannot execute/i.test(out2)) throw this.fail("SETUP_DIR_NOEXEC", "the engine cannot be executed from our folder", res, { folder: "~/.fluxgate/remote" });
        if (rc2 === 127 || rc2 === -1) throw this.fail("SERVER_NOT_RUNNABLE", "the engine could not start on this machine", res, { folder: "~/.fluxgate/remote" });
        if (rc2 !== 0 || !out2.includes(version4)) {
          let f = this.fail("CLI_UNRESPONSIVE", "the engine did not report the expected version", res, { expected: version4 });
          throw f.commands = [{ label: "remote_check", command: check3 }], f;
        }
        return out2.trim();
      }
    };

export { CLASSIFY_FN, EngineInstaller, SHA256_CMD, checkScript, defaultFetch, downloadScript, header, lockScript, prepareRemoteEngine, remoteCheckCommand, sha2562, unlockScript, uploadCleanupScript, uploadFinishScript, uploadReceiveCommand, verifyScript };
