// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import fs67 from "node:fs";
let WriterLockChecker;

    WriterLockChecker = class {
      /**
       * Check whether a session JSONL file is currently held by another writer.
       * Returns 'free', 'locked_by_other', or 'unknown' (never 'locked_by_us' here — the caller
       * compares with its own configDir to determine that).
       * Never throws, never modifies any file.
       */
      check(jsonlPath) {
        let lockFilePath = jsonlPath.replace(/\.jsonl$/, ".lock");
        try {
          let stat3 = fs67.statSync(lockFilePath);
          if (stat3.isFile() && Date.now() - stat3.mtimeMs < 300 * 1e3)
            return { state: "locked_by_other", reason: "companion .lock file exists (< 5 min old)" };
        } catch {
        }
        let fd2 = null;
        try {
          return fd2 = fs67.openSync(jsonlPath, "r+"), { state: "free", reason: "exclusive open succeeded" };
        } catch (err) {
          let e10 = err;
          return e10.code === "EBUSY" || e10.code === "EPERM" ? { state: "locked_by_other", reason: `file is locked (${e10.code})` } : e10.code === "ENOENT" ? { state: "unknown", reason: "file not found" } : { state: "unknown", reason: `open failed: ${e10.code ?? String(err)}` };
        } finally {
          if (fd2 !== null)
            try {
              fs67.closeSync(fd2);
            } catch {
            }
        }
      }
    };

export { WriterLockChecker };
