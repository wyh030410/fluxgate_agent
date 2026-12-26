// Signing in through the website instead of pasting a key (docs/LOGIN-FLOW.md, "Signing in through the website").
//
// The browser opens <site>/connect.html with, behind the "#" (never sent to a server): a port on this computer, a public
// key made for this one attempt and a random state. The user is signed in there and allows it; the page takes or
// creates the user's own key "Fluxgate Agent", encrypts it for that public key and opens
// http://127.0.0.1:<port>/login with the result. So the browser's history and every log hold ciphertext only, which
// nobody can read once this attempt is over. The API key never reaches the interface of the app.
import { randomBytes, webcrypto } from "node:crypto";
import http from "node:http";
import { describeError } from "../utils/error-summary";
import { logTaskProgress, logTaskWarn } from "../utils/task-logger";
import { FLUXGATE_SITE_ORIGIN } from "../workbench/contracts/site-urls";
import { connectWithKey, type ConnectOptions, type ConnectResult } from "./fluxgate";

const LOG = "FluxgateIntegration";
const LIFETIME_MS = 10 * 60 * 1000;
const INFO = "fluxgate-login-1";
const PAGE = `${FLUXGATE_SITE_ORIGIN}/connect.html`;

export type WebLoginState =
  | { state: "waiting" | "checking" | "expired" }
  | { state: "finished"; result: ConnectResult };

interface Attempt {
  id: string;
  secret: Uint8Array<ArrayBuffer>;
  privateKey: webcrypto.CryptoKey;
  server: http.Server;
  timer: NodeJS.Timeout;
  status: WebLoginState;
  /** Ask whose local data to use, although the website says who it is: corrects an earlier answer. */
  choose: boolean;
  /** What the website handed over, kept only while the user still has to say whose local data to use. */
  granted: Granted | null;
}
interface Granted {
  key: string;
  user: string;
}
let current: Attempt | null = null;

const b64 = (bytes: Uint8Array | ArrayBuffer) => Buffer.from(bytes as ArrayBuffer).toString("base64url");
const bytesOf = (text: string) => new Uint8Array(Buffer.from(text, "base64url"));

function stopListening(attempt: Attempt): void {
  attempt.server.close();
  attempt.server.closeIdleConnections();
}
function end(attempt: Attempt): void {
  clearTimeout(attempt.timer);
  stopListening(attempt);
  attempt.granted = null;
  if (current === attempt) current = null;
}

/** Decrypt what the page sent. Throws for anything that was not made for this attempt. */
async function open(attempt: Attempt, sender: string, data: string): Promise<Granted> {
  const { subtle } = webcrypto;
  const publicKey = await subtle.importKey("raw", bytesOf(sender), { name: "ECDH", namedCurve: "P-256" }, false, []);
  const shared = await subtle.importKey("raw", await subtle.deriveBits({ name: "ECDH", public: publicKey }, attempt.privateKey, 256), "HKDF", false, ["deriveKey"]);
  const key = await subtle.deriveKey({ name: "HKDF", hash: "SHA-256", salt: attempt.secret, info: new TextEncoder().encode(INFO) }, shared, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
  const bytes = bytesOf(data);
  const plain = await subtle.decrypt({ name: "AES-GCM", iv: bytes.subarray(0, 12), additionalData: attempt.secret }, key, bytes.subarray(12));
  const value = JSON.parse(Buffer.from(plain).toString("utf8"));
  if (typeof value?.key !== "string" || !Number.isSafeInteger(value.user) || value.user <= 0) throw new Error("unexpected content");
  return { key: value.key, user: String(value.user) };
}

async function finish(attempt: Attempt, account?: string): Promise<ConnectResult> {
  const { key, user } = attempt.granted!;
  attempt.status = { state: "checking" };
  let result: ConnectResult;
  try {
    // Cancelled, or replaced by a later attempt, while the gateway checks the key: then nothing is stored.
    const options: ConnectOptions = { account, user, choose: attempt.choose, wanted: () => current === attempt };
    result = await connectWithKey(key, options);
  } catch (err) {
    logTaskWarn(LOG, "web-login-failed", { error: describeError(err) });
    result = { ok: false, code: "UNCONFIRMED" };
  }
  if (result.ok || result.code !== "CHOOSE_ACCOUNT") attempt.granted = null;
  attempt.status = { state: "finished", result };
  return result;
}

async function receive(attempt: Attempt, req: http.IncomingMessage, res: http.ServerResponse): Promise<void> {
  const answer = (status: number, location?: string) => {
    res.writeHead(status, { "cache-control": "no-store", "referrer-policy": "no-referrer", connection: "close", ...(location ? { location } : {}) });
    res.end();
  };
  const { port } = attempt.server.address() as { port: number };
  // Only a page the browser opened itself, at this address: no other host name that points here.
  if (req.method !== "GET" || req.headers.host !== `127.0.0.1:${port}`) return answer(404);
  const url = new URL(req.url ?? "/", "http://127.0.0.1");
  if (url.pathname !== "/login" || url.searchParams.get("s") !== b64(attempt.secret)) return answer(404);
  // One answer per attempt: a second one (reload, back) changes nothing.
  if (attempt.status.state !== "waiting") return answer(302, `${PAGE}#done`);
  attempt.status = { state: "checking" };
  try {
    attempt.granted = await open(attempt, url.searchParams.get("e") ?? "", url.searchParams.get("d") ?? "");
  } catch (err) {
    logTaskWarn(LOG, "web-login-unreadable", { error: describeError(err) });
    attempt.status = { state: "waiting" };
    return answer(302, `${PAGE}#failed`);
  }
  const result = await finish(attempt);
  answer(302, `${PAGE}#${result.ok || result.code === "CHOOSE_ACCOUNT" ? "done" : "failed"}`);
  stopListening(attempt);
}

/** Start an attempt; an earlier one ends. `url` is for the browser. */
async function startWebLogin({ choose = false, locale }: { choose?: boolean; locale?: unknown } = {}): Promise<{ id: string; url: string }> {
  if (current) end(current);
  const pair = await webcrypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, false, ["deriveBits"]);
  const publicKey = b64(await webcrypto.subtle.exportKey("raw", pair.publicKey));
  // Every program on 127.0.0.1 shares its cookies, so the headers of the browser can be large.
  const server = http.createServer({ maxHeaderSize: 64 * 1024 });
  await new Promise<void>((resolve, reject) => server.once("error", reject).listen(0, "127.0.0.1", resolve));
  const expires = Math.floor((Date.now() + LIFETIME_MS) / 1000); // the page does not hand over a key to nobody
  const attempt: Attempt = {
    id: randomBytes(16).toString("hex"),
    secret: webcrypto.getRandomValues(new Uint8Array(16)),
    privateKey: pair.privateKey,
    server,
    timer: setTimeout(() => {
      stopListening(attempt);
      attempt.granted = null;
      if (attempt.status.state === "waiting" || (attempt.status.state === "finished" && !attempt.status.result.ok)) attempt.status = { state: "expired" };
    }, LIFETIME_MS),
    status: { state: "waiting" },
    choose,
    granted: null
  };
  attempt.timer.unref();
  server.on("error", (err) => logTaskWarn(LOG, "web-login-server", { error: describeError(err) }));
  server.on("request", (req, res) => void receive(attempt, req, res).catch((err) => {
    logTaskWarn(LOG, "web-login-failed", { error: describeError(err) });
    res.destroy();
  }));
  // Two starts at the same time: the later one counts.
  server.unref();
  if (current) end(current);
  current = attempt;
  logTaskProgress(LOG, "web-login-started", {});
  const { port } = server.address() as { port: number };
  return { id: attempt.id, url: `${PAGE}#p=${port}&k=${publicKey}&s=${b64(attempt.secret)}&x=${expires}${locale === "en" ? "&l=en" : ""}` };
}

const webLoginState = (id: string): WebLoginState => (current?.id === id ? current.status : { state: "expired" });

/** The user's answer to CHOOSE_ACCOUNT. */
async function chooseWebLoginAccount(id: string, account: string): Promise<WebLoginState> {
  if (current?.id !== id || !current.granted || current.status.state !== "finished") return webLoginState(id);
  await finish(current, account);
  return webLoginState(id);
}

function cancelWebLogin(id: string): void {
  if (current?.id === id) end(current);
}

export { cancelWebLogin, chooseWebLoginAccount, startWebLogin, webLoginState };
