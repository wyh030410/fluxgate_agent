// A language server that notes what it was started with and answers one hover.
const fs = require("node:fs");
fs.appendFileSync(process.argv[2], JSON.stringify({ args: process.argv.slice(3), env: Object.fromEntries(Object.entries(process.env).filter(([k]) => /^(ANTHROPIC|CLAUDE|LSP_)/.test(k))) }) + "\n");
let buffer = Buffer.alloc(0);
const send = (m) => { const b = Buffer.from(JSON.stringify({ jsonrpc: "2.0", ...m })); process.stdout.write(`Content-Length: ${b.length}\r\n\r\n`); process.stdout.write(b); };
process.stdin.on("data", (d) => {
  buffer = Buffer.concat([buffer, d]);
  for (;;) {
    const at = buffer.indexOf("\r\n\r\n");
    if (at < 0) return;
    const n = Number(/Content-Length: (\d+)/i.exec(buffer.subarray(0, at).toString())[1]);
    if (buffer.length < at + 4 + n) return;
    const m = JSON.parse(buffer.subarray(at + 4, at + 4 + n).toString());
    buffer = buffer.subarray(at + 4 + n);
    if (m.method === "initialize") send({ id: m.id, result: { capabilities: { hoverProvider: true, textDocumentSync: 1 } } });
    else if (m.method === "textDocument/hover") send({ id: m.id, result: { contents: "HOVER_FROM_SERVER" } });
    else if (m.method === "exit") process.exit(0);
    else if (m.id !== undefined) send({ id: m.id, result: null });
  }
});
