// An app opened from Finder gets only the PATH of the system. Homebrew, the Node installer and version managers add
// theirs in the profile of the user's shell, so that shell is asked once. Its answer is never logged.
import { spawn } from "node:child_process";
import * as fs from "node:fs";
import * as path from "node:path";

const MARK = "__FLUXGATE_PATH__";
const MAX_OUTPUT = 1024 * 1024;

/** PATH of the login shell, or null when it does not answer in time. Never rejects. */
export function readLoginShellPath(env: NodeJS.ProcessEnv = process.env, timeoutMs = 3000): Promise<string | null> {
  return new Promise<string | null>((resolve) => {
    const shell = env.SHELL && path.isAbsolute(env.SHELL) ? env.SHELL : "/bin/zsh";
    // detached: a group of its own, so that whatever a hanging profile started ends with it.
    const child = spawn(shell, ["-ilc", `echo ${MARK}; /usr/bin/printenv PATH; echo ${MARK}`], { env, detached: true, stdio: ["ignore", "pipe", "ignore"] });
    const timer = setTimeout(() => {
      resolve(null);
      child.stdout.destroy();
      try {
        if (child.pid) process.kill(-child.pid, "SIGKILL");
      } catch {
      }
    }, timeoutMs);
    let text = "";
    child.stdout.setEncoding("utf8");
    child.stdout.on("data", (chunk: string) => {
      text = (text + chunk).slice(-MAX_OUTPUT);
      const found = new RegExp(`${MARK}\\r?\\n(.*?)\\r?\\n${MARK}`).exec(text);
      if (!found) return;
      resolve(found[1]);
      // Something the profile left running may hold the pipe open.
      child.stdout.destroy();
    });
    child.on("error", () => {
      clearTimeout(timer);
      resolve(null);
    });
    child.on("close", () => {
      clearTimeout(timer);
      resolve(null);
    });
  }).catch(() => null);
}

function isDirectory(dir: string) {
  try {
    return fs.statSync(dir).isDirectory();
  } catch {
    return false;
  }
}

/** The shell's folders first, then those the app was started with, then the usual ones that exist. */
export function mergeMacPath(current: string | undefined, fromShell: string | null, home: string, exists = isDirectory) {
  const usual = ["/opt/homebrew/bin", "/usr/local/bin", path.posix.join(home, ".local/bin")].filter((dir) => exists(dir));
  const all = [...(fromShell ?? "").split(":"), ...(current ?? "").split(":"), ...usual];
  return [...new Set(all.filter((dir) => path.posix.isAbsolute(dir)))].join(":");
}
