// What only a qa build does (BUILD_KIND, compiled in; docs/RELEASE.md "Build kinds"). A test package runs on
// computers where a real Fluxgate may be installed: it must not touch that one's data or links, and its crash
// dumps stay with the test.
import path from "node:path";
import { BUILD_KIND } from "./fluxgate-site";

interface QaHost {
  app: { getPath(name: "appData"): string; setPath(name: "crashDumps", dir: string): void };
  crashReporter: { start(options: { uploadToServer: boolean }): void };
  env: NodeJS.ProcessEnv;
  refuse(reason: string): void;
}

/** Call before anything uses the user data directory. */
function applyQaRules({ app, crashReporter, env, refuse }: QaHost): void {
  if (BUILD_KIND !== "qa") return;
  const dir = env.FLUXGATE_STUDIO_USER_DATA?.trim();
  if (!dir || !path.isAbsolute(dir)) return refuse("this is a test build: set FLUXGATE_STUDIO_USER_DATA to a directory of its own");
  const fromReal = path.relative(path.join(app.getPath("appData"), "FluxgateAgent"), dir);
  if (!fromReal || (!fromReal.startsWith("..") && !path.isAbsolute(fromReal))) return refuse("this is a test build: it does not run on the data of an installed Fluxgate");
  // Inherited from a parent Electron app, whose crash handler would otherwise collect this app's dumps.
  delete env.CHROME_CRASHPAD_PIPE_NAME;
  app.setPath("crashDumps", path.join(dir, "crashDumps"));
  crashReporter.start({ uploadToServer: false });
}

export { applyQaRules };
