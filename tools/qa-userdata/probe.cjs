// Main script of the small test app (run.mjs copies it next to rules.cjs, the bundled apps/desktop/src/qa-build.ts).
// It calls the real applyQaRules in a real Electron and notes whether the default user data directory exists before
// and after. No window. `userData` is read only at the very end: reading it can create the directory by itself.
const { app, crashReporter } = require("electron");
const fs = require("node:fs");
const path = require("node:path");
const { applyQaRules } = require("./rules.cjs");

const { name } = require("./package.json");
const appData = app.getPath("appData");
const defaultDir = path.join(appData, name);
const note = { electron: process.versions.electron, packaged: app.isPackaged, appName: app.name, appData, defaultDir };
const save = () => fs.writeFileSync(process.env.PROBE_OUT, JSON.stringify(note, null, 2));

note.defaultDirBeforeRules = fs.existsSync(defaultDir);
save();
applyQaRules({
  app,
  crashReporter,
  env: process.env,
  execPath: process.execPath,
  // The same as in apps/desktop/src/main.ts.
  refuse: (reason) => {
    note.refused = reason;
    note.defaultDirAfterRules = fs.existsSync(defaultDir);
    save();
    process.stderr.write(`Fluxgate Agent: ${reason}\n`);
    process.exit(1);
  }
});
note.defaultDirAfterRules = fs.existsSync(defaultDir);
save();
note.crashDumps = app.getPath("crashDumps");
note.userData = app.getPath("userData");
save();
app.exit(0);
