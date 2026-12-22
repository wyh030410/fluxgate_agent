// Text from outside (a gateway's error message) without the user's keys, before it is shown, stored or logged.
// On its own, without the database: error handling must work (and be testable) without one. personal-key.ts
// reports every key this process gets to know; one that was replaced or refused stays known, because an answer
// to a request made with it may still arrive.
import { redactFreeText } from "../utils/redact-text";

const known = new Set<string>();

function maskKey(key: string | null): void {
  if (key) known.add(key);
}

function withoutKeys(text: string): string {
  let out = text;
  for (const key of known) out = out.replaceAll(key, "***");
  return redactFreeText(out);
}

export { maskKey, withoutKeys };
