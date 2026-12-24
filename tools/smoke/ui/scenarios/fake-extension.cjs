// A stand-in for the Fluxgate browser extension: pairs with the workbench over 127.0.0.1 with the extension's own
// protocol code and shares tabs that exist only here. It records the actions it is asked to do and does nothing.
const path = require("node:path");
const { pathToFileURL } = require("node:url");

const EXTENSION = "lnceplghbmmlaalmmoakggiahfcaalol";
module.exports.connect = async (code, tabs) => {
  const p = await import(pathToFileURL(path.resolve(__dirname, "../../../../apps/extension/lib/protocol.js")).href);
  const { port, offerId, secret } = p.parsePairingCode(code), done = [];
  const socket = new WebSocket(`ws://127.0.0.1:${port}${p.BRIDGE_PATH}`, { headers: { origin: `chrome-extension://${EXTENSION}` } });
  let key = null, sent = 0, received = 0, cnonce, nonce, chain = Promise.resolve();
  const seal = async (msg) => { const seq = ++sent; socket.send(JSON.stringify({ t: "sealed", seq, ct: await p.sealFrame(key, "e2b", seq, JSON.stringify(msg)) })); };
  const paired = new Promise((resolve, reject) => {
    const handle = async (data) => {
      const msg = JSON.parse(data);
      if (msg.t === "hello") {
        nonce = msg.nonce; cnonce = p.randomToken(32);
        return socket.send(JSON.stringify({ t: "pair", v: 1, offerId, cnonce, mac: await p.hmac(secret, p.MAC_LABELS.pair, nonce, cnonce, offerId), browser: { brand: "chrome", version: "140" }, extVersion: "1.0.0" }));
      }
      if (msg.t === "paired") {
        key = await p.deriveSessionKey(await p.derivePairedKey(secret, nonce, cnonce, msg.clientId), nonce, cnonce, msg.clientId);
        await seal({ t: "state", tabs });
        return resolve();
      }
      if (msg.t !== "sealed") return reject(new Error(`the workbench refused the extension: ${data}`));
      const inner = JSON.parse(await p.openFrame(key, "b2e", ++received, msg.ct));
      if (inner.t !== "cmd") return;
      done.push({ action: inner.action, args: inner.args });
      await seal({ t: "result", commandId: inner.commandId, ok: true, data: { url: inner.args?.url ?? tabs[0].url } });
    };
    socket.addEventListener("message", (e) => { chain = chain.then(() => handle(String(e.data))).catch(reject); });
    socket.addEventListener("error", () => reject(new Error("no connection to the extension bridge")));
  });
  await paired;
  return { done, close: () => socket.close() };
};
