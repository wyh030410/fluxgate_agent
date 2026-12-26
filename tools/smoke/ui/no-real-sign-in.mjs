// "Sign in" with an official Claude account runs `claude auth login`, and the engine itself opens the browser of whoever
// runs the tests: shell.openExternal of the desktop process never sees it. In UI runs that command is never started. A
// program that prints an address and waits, as the engine does, takes its place, so the button and "cancel" can be pressed.
import { createRequire, syncBuiltinESMExports } from "node:module";
import { promisify } from "node:util";

const child = createRequire(import.meta.url)("node:child_process");
const url = "https://claude.ai/oauth/authorize?code=true&client_id=ui-test";
const program = `console.log("Opening browser to sign in\\u2026\\nIf the browser didn't open, visit: ${url}"); setTimeout(() => process.exit(1), 600000);`;
const signIn = (args) => Array.isArray(args) && (args.some((a, i) => a === "auth" && args[i + 1] === "login") || args.includes("setup-token"));

for (const name of ["spawn", "execFile", "spawnSync", "execFileSync"]) {
  const wrap = (real) => function (file, args, options, ...rest) {
    if (!signIn(args)) return real.apply(this, arguments);
    return real.call(this, process.execPath, ["-e", program], { ...options, env: { ...(options?.env ?? process.env), ELECTRON_RUN_AS_NODE: "1", NODE_OPTIONS: "" } }, ...rest);
  };
  const real = child[name], own = real[promisify.custom];
  child[name] = wrap(real);
  // promisify(execFile) gives { stdout, stderr }; without this it would give the bare output.
  if (own) Object.defineProperty(child[name], promisify.custom, { value: wrap(own) });
}
syncBuiltinESMExports();
