// A stand-in for node-pty, which a checkout without the packaged app's native parts does not have: a prompt that knows
// `echo <text>` and `count <n>` (one line each 200 ms). It starts no program.
import fs from "node:fs";
import path from "node:path";

const PTY = `const { EventEmitter } = require("node:events");
exports.spawn = (file, args, options) => {
  const out = new EventEmitter(), prompt = "PS " + options.cwd + "> ";
  let line = "", timer = null;
  const say = (text) => out.emit("data", text);
  setTimeout(() => say(prompt), 50);
  const run = (command) => {
    const [name, ...rest] = command.trim().split(" ");
    if (name === "echo") say(rest.join(" ") + "\\r\\n");
    if (name !== "count") return say(prompt);
    let n = 0;
    timer = setInterval(() => { say("line " + ++n + "\\r\\n"); if (n >= Number(rest[0])) { clearInterval(timer); say(prompt); } }, 200);
  };
  return {
    pid: 0, on() {}, resize() {}, pause() {}, resume() {},
    kill() { clearInterval(timer); out.emit("exit", { exitCode: 0 }); },
    onData: (f) => out.on("data", f), onExit: (f) => out.on("exit", f),
    write(data) { for (const c of data) { if (c === "\\r") { const command = line; line = ""; say("\\r\\n"); run(command); } else { line += c; say(c); } } }
  };
};
`;

/** Returns the environment for the run. */
export function fakePty(dir) {
  const home = path.join(dir, "node-pty");
  fs.mkdirSync(home, { recursive: true });
  fs.writeFileSync(path.join(home, "index.js"), PTY);
  return { FLUXGATE_UI_MODULES: dir };
}
