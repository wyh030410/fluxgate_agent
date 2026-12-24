// Which interface goes into the installer.
//   (unset)                     apps/frontend/prebuilt, the pinned copy the release checks look at
//   FLUXGATE_FRONTEND=source    build apps/frontend/src now and package that
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

export function packagedFrontendDir(root, choice = process.env.FLUXGATE_FRONTEND ?? "") {
  const app = path.join(root, "apps", "frontend");
  if (choice === "" || choice === "prebuilt") return path.join(app, "prebuilt");
  if (choice !== "source") throw new Error(`FLUXGATE_FRONTEND must be "source" or "prebuilt", got ${JSON.stringify(choice)}`);
  const vite = path.join(root, "node_modules", "vite", "bin", "vite.js");
  const run = spawnSync(process.execPath, [vite, "build"], { cwd: app, stdio: "inherit" });
  if (run.status !== 0) throw new Error("the interface did not build (apps/frontend)");
  const dist = path.join(app, "dist");
  if (!fs.existsSync(path.join(dist, "index.html"))) throw new Error("apps/frontend/dist/index.html is missing");
  return dist;
}
