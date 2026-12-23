// What only a qa build does (BUILD_KIND, compiled in; docs/RELEASE.md "Build kinds"). A test package runs on
// computers where a real Fluxgate may be installed: it must not touch that one's data or links, and its crash
// dumps stay with the test.
import fs from "node:fs";
import path from "node:path";
import { BUILD_KIND } from "./fluxgate-site";

interface QaHost {
  app: { getPath(name: "appData"): string; setPath(name: "userData" | "crashDumps", dir: string): void };
  crashReporter: { start(options: { uploadToServer: boolean }): void };
  env: NodeJS.ProcessEnv;
  execPath: string;
  refuse(reason: string): void;
}

const windows = process.platform === "win32";

/** `dir` with links, short names and mapped drives of its existing part resolved; null when that cannot be told. */
function realDirectory(dir: string): string | null {
  const rest: string[] = [];
  for (let at = path.resolve(dir); ; at = path.dirname(at)) {
    // lstat: a link to something that does not exist (yet) is there, and must not pass for a new directory.
    if (fs.lstatSync(at, { throwIfNoEntry: false })) return path.join(fs.realpathSync.native(at), ...rest);
    if (path.dirname(at) === at) return null;
    rest.unshift(path.basename(at));
  }
}

/** A directory on a drive, written so that it has one meaning: no share, \\?\ form, drive-relative path or stream. */
function isPlainPath(dir: string): boolean {
  if (!windows) return path.isAbsolute(dir);
  // Windows drops dots and spaces at the end of a name.
  return /^[A-Za-z]:[\\/][^:]*$/.test(dir) && !dir.split(/[\\/]/).some((name) => /[. ]$/.test(name) && name !== "." && name !== "..");
}

const within = (child: string, parent: string): boolean => {
  const rel = path.relative(parent, child);
  return !rel || (rel !== ".." && !rel.startsWith(`..${path.sep}`) && !path.isAbsolute(rel));
};

/** The directory a qa build may use for `raw`, or null: neither inside nor around an installed Fluxgate or its data. */
function ownDirectory(raw: string, taken: string[]): string | null {
  try {
    const dir = isPlainPath(raw) ? realDirectory(raw) : null;
    if (!dir || !isPlainPath(dir)) return null;
    for (const t of taken) for (const other of [t, realDirectory(t)]) if (other && (within(dir, other) || within(other, dir))) return null;
    return dir;
  } catch {
    return null; // not readable: cannot be judged
  }
}

let takenByOthers: string[] | null = null; // set once the rules below have run

/**
 * The directory to use where the app's data is to be `dir` (storage-config.json, a move or an adoption in the
 * settings), or null when a qa build must not use it: the same rule as for its user data directory. Other builds: `dir`.
 */
function allowedDataDir(dir: string): string | null {
  if (BUILD_KIND !== "qa") return dir;
  return takenByOthers && ownDirectory(dir, takenByOthers);
}

/** Call before anything uses the user data directory. */
function applyQaRules({ app, crashReporter, env, execPath, refuse }: QaHost): void {
  if (BUILD_KIND !== "qa") return;
  const raw = env.FLUXGATE_STUDIO_USER_DATA;
  if (!raw?.trim()) return refuse("this is a test build: set FLUXGATE_STUDIO_USER_DATA to a directory of its own");
  const taken = [path.join(app.getPath("appData"), "FluxgateAgent"), path.dirname(execPath)];
  if (windows) {
    taken.push("F:\\fluxgate"); // the owner's installation
    if (env.LOCALAPPDATA) taken.push(path.join(env.LOCALAPPDATA, "Programs", "fluxgate")); // the installer's default
  }
  takenByOthers = taken;
  const dir = ownDirectory(raw, taken);
  if (!dir) return refuse("this is a test build: FLUXGATE_STUDIO_USER_DATA must be a full path on a drive, apart from an installed Fluxgate, its data and this program");
  // What was checked is what is used.
  env.FLUXGATE_STUDIO_USER_DATA = dir;
  // Inherited from a parent Electron app, whose crash handler would otherwise collect this app's dumps.
  delete env.CHROME_CRASHPAD_PIPE_NAME;
  // Before the crash reporter: starting it makes Electron look up the user data directory, and create the default one
  // (%APPDATA%\Fluxgate) when none is set. main.ts sets the same directory again.
  try {
    fs.mkdirSync(dir, { recursive: true });
    app.setPath("userData", dir);
  } catch (error) {
    return refuse(`this is a test build: FLUXGATE_STUDIO_USER_DATA cannot be used: ${(error as Error).message}`);
  }
  app.setPath("crashDumps", path.join(dir, "crashDumps"));
  crashReporter.start({ uploadToServer: false });
}

export { allowedDataDir, applyQaRules };
