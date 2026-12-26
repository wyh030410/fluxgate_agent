// Hooks of the types prompt and agent are run by the engine: it asks the model, with the sub-agent held to what may run
// without asking. The ones the user turned on go into a small plugin folder of our own. The folder's name is its
// content, so a running engine keeps the one it started with.
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import type { HookSpec } from "./extras";

export interface EngineHook { event: string; matcher?: string | null; timeoutSec?: number | null; spec?: HookSpec }
export const isModelHook = (h: EngineHook): boolean => h.spec?.type === "prompt" || h.spec?.type === "agent";

export function modelHooksDir(root: string, hooks: EngineHook[]): string | null {
  const events: Record<string, unknown[]> = {};
  for (const h of hooks) if (isModelHook(h)) (events[h.event] ??= []).push({ ...h.matcher ? { matcher: h.matcher } : {}, hooks: [{ ...h.spec, ...h.timeoutSec ? { timeout: h.timeoutSec } : {} }] });
  if (!Object.keys(events).length) return null;
  const text = JSON.stringify({ hooks: events }, null, 2), dir = path.join(root, `h-${createHash("sha256").update(text).digest("hex").slice(0, 24)}`), file = path.join(dir, "hooks", "hooks.json");
  try { if (fs.readFileSync(file, "utf8") === text && fs.existsSync(path.join(dir, ".claude-plugin", "plugin.json"))) return dir; } catch { /* Not there yet. */ }
  fs.mkdirSync(path.join(dir, ".claude-plugin"), { recursive: true });
  fs.mkdirSync(path.join(dir, "hooks"), { recursive: true });
  fs.writeFileSync(file, text);
  fs.writeFileSync(path.join(dir, ".claude-plugin", "plugin.json"), JSON.stringify({ name: "fluxgate-hooks", version: "1.0.0", description: "Hooks the user turned on" }));
  return dir;
}
