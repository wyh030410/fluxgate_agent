// Claude's task list (TaskCreate, TaskUpdate). The engine keeps it in files of its own session, <config>/tasks/<engine
// session>/<id>.json, and says nothing about it when it starts; the interface has it from `tasks.updated`. So the reading
// of the engine's messages starts with the list shown last, and a conversation that goes on under another engine session
// (rewind, summary, fork) takes the files along as the list stood there.
import fs from "node:fs";
import path from "node:path";
import { SAID_KINDS, visibleHistory } from "./history";
import { storedEvents } from "./rewind";

/** The list of the conversation as it stands now. */
function currentTasks(store: any, record: any) {
  if (!store.lastEvent(record.accountId, record.id, ["tasks.updated"])) return [];
  return visibleHistory(storedEvents(store, record.accountId, record.id, [...SAID_KINDS, "tasks.updated"])).findLast((e: any) => e.kind === "tasks.updated")?.payload.items ?? [];
}

const folderOf = (configDir: any, engineSessionId: any) => path.join(configDir, "tasks", engineSessionId);
function carryTasks(configDir: any, from: any, to: any, items: any) {
  const tasks = items.filter((t: any) => /^\d+$/.test(t.id));
  if (!tasks.length || ![from, to].every((id) => /^[0-9a-f-]{36}$/i.test(id))) return;
  const source = folderOf(configDir, from), target = folderOf(configDir, to), known = new Set(tasks.map((t: any) => t.id));
  const read = (name: any) => { try { return fs.readFileSync(path.join(source, name), "utf8"); } catch { return ""; } };
  const detail = (id: any) => { try { return JSON.parse(read(`${id}.json`)); } catch { return {}; } };
  let names: any = [];
  try { names = fs.readdirSync(source); } catch { /* it had none of its own */ }
  fs.mkdirSync(target, { recursive: true });
  for (const { id, content, activeForm, status } of tasks) {
    const old = detail(id), kept = (ids: any) => (Array.isArray(ids) ? ids : []).filter((x) => known.has(x));
    fs.writeFileSync(path.join(target, `${id}.json`), JSON.stringify({ description: content, ...old, id, subject: content, ...activeForm ? { activeForm } : {}, status, blocks: kept(old.blocks), blockedBy: kept(old.blockedBy) }, null, 2));
  }
  // A number that was used once is not given out again.
  const used = [read(".highwatermark"), ...names, ...known].map((x) => Number.parseInt(x, 10)).filter(Number.isInteger);
  fs.writeFileSync(path.join(target, ".highwatermark"), String(Math.max(...used)));
}

export { carryTasks, currentTasks };
