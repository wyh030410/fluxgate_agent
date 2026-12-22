// The key that encrypts what the backend stores (the API key, workbench credentials): kept in `secret.bin`, itself
// encrypted by the operating system (Electron safeStorage).
//
// Null when that is not possible: the backend then keeps the API key in memory only and the user pastes it again
// after a restart. The key is never written in clear. (Up to 0.6.5 it was, to secret-fallback.txt, next to the data
// it protects; that file is removed.)
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

interface SafeStorage {
  isEncryptionAvailable(): boolean;
  encryptString(text: string): Buffer;
  decryptString(data: Buffer): string;
}

const HEX_KEY_RE = /^[0-9a-f]{64}$/i;

function loadSecretKey({ dir, safeStorage, log }: { dir: string; safeStorage: SafeStorage; log: (line: string) => void }): string | null {
  const file = path.join(dir, "secret.bin");
  try {
    fs.rmSync(path.join(dir, "secret-fallback.txt"), { force: true });
  } catch (err: any) {
    log(`secret key: cannot remove the old plaintext file: ${err.message}`);
  }
  if (!safeStorage.isEncryptionAvailable()) {
    log("secret key: safeStorage unavailable, nothing secret is saved in this run");
    return null;
  }
  if (fs.existsSync(file)) {
    try {
      const key = safeStorage.decryptString(fs.readFileSync(file));
      if (HEX_KEY_RE.test(key)) return key;
      log("secret key: unexpected content");
    } catch (err: any) {
      log(`secret key: cannot be read: ${err.message}`);
    }
  }
  const key = crypto.randomBytes(32).toString("hex");
  try {
    const encrypted = safeStorage.encryptString(key);
    // What could not be read now may be readable another time: keep it beside the new one.
    if (fs.existsSync(file)) fs.renameSync(file, `${file}.unreadable-${Date.now()}`);
    fs.writeFileSync(file, encrypted);
  } catch (err: any) {
    log(`secret key: cannot be saved, nothing secret is saved in this run: ${err.message}`);
    return null;
  }
  log("secret key: generated and encrypted with safeStorage");
  return key;
}

export { loadSecretKey };
