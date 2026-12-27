// Files that belong to a session besides its records: what the engine keeps of the conversation, and its attachments.
import * as signIn from "./contracts/auth";
import { removeEngineSession } from "./engine-files";
import { storedEvents } from "./rewind";

const MODES: string[] = (signIn as Record<string, any>).AUTH_MODES;
/** Kinds of sessions whose engine keeps its files on another system. */
const ELSEWHERE = new Set(["wsl", "ssh"]);

/** Every engine session these records ever had, also the ones an undo could go back to; not those of the session it was forked from. */
function engineSessionsOf(store: any, record: any): string[] {
  const resets = storedEvents(store, record.accountId, record.id, ["conversation.reset"]).flatMap(({ payload }: any) => [payload.engine?.engineSessionId, payload.previous?.engineSessionId]);
  // Another system is not asked about a conversation that never started there.
  const started = record.engineVersion || !ELSEWHERE.has(record.runnerKind);
  return [...new Set<string>([started ? record.engineSessionId : null, ...resets].filter(Boolean))];
}

/**
 * Removes what the engine kept of one deleted session. What could not be removed stays noted, and the next deletion of a
 * session tries it again. `elsewhere` removes the files of sessions in WSL and on SSH machines.
 */
export async function removeEngineFiles({ store, auth, logger, elsewhere }: any, row: any): Promise<void> {
  try {
    let failed: any = null;
    if (row.engineIds.length && ELSEWHERE.has(row.runnerKind)) await elsewhere(row);
    else if (auth?.configDirFor) for (const id of row.engineIds) for (const mode of MODES) try { removeEngineSession(auth.configDirFor(row.ownerId, mode), id); } catch (err) { failed ??= err; }
    if (failed) throw failed;
    store.forgetDeletedSession(row.id);
  } catch (err: any) {
    logger.warn(`[workbench] files of a deleted session stay for now (${row.runnerKind})`, err?.hint ?? err?.code ?? "unknown");
  }
}

/**
 * A fork's conversation names files of the session it comes from, and that one's of the one before: they stay until the
 * last fork is gone. So does an engine session that another session has too (a conversation from the terminal, continued twice).
 */
function removeUnused(deps: any): void {
  const used: Set<string> = deps.store.idsInUse();
  const noted: any[] = deps.store.deletedSessions(), known = new Set(noted.map((row) => row.id));
  let unused = noted, before;
  do {
    before = unused.length;
    unused = unused.filter((row: any) => {
      if (![row.id, ...row.engineIds].some((id) => used.has(id))) return true;
      for (const id of [row.id, ...row.engineIds, ...row.parentIds]) used.add(id);
      return false;
    });
  } while (unused.length < before);
  // A session is missing in the chain of one that is still in use: what came before it is not known, so everything stays.
  if (noted.some((row) => !unused.includes(row) && row.parentIds.some((id: string) => !known.has(id) && !deps.store.hasSession(id)))) return;
  for (const row of unused) void removeEngineFiles(deps, row);
}

/**
 * Call it while the records are there; the function it returns removes the files once they are gone, except what a
 * session that is left still uses. Files in WSL and on SSH machines go a moment later.
 */
export function sessionLeftovers(svc: any, accountId: string, sessionIds: string[]): () => void {
  const { store, auth, attachments, logger } = svc;
  let named: string[] = [], noted = false;
  const attempt = (what: string, run: () => void) => { try { run(); } catch (err: any) { logger.warn(`[workbench] ${what} of a deleted session not removed`, err?.code ?? "unknown"); } };
  attempt("transcripts", () => {
    store.closeFamilyGaps();
    for (const id of sessionIds) {
      const record = store.getSession(accountId, id);
      if (record) store.noteDeletedSession({ id, ownerId: accountId, parentIds: record.forkFromMessageId ? [record.parentSessionId] : [], runnerKind: record.runnerKind, sshEnvironmentId: record.sshEnvironmentId, engineIds: engineSessionsOf(store, record) });
    }
    noted = true;
  });
  attempt("attachments", () => { if (attachments) named = [...store.attachmentUses(accountId, sessionIds).keys()]; });
  return () => {
    // Without the notes nobody knows what the sessions that are left come from.
    if (noted) attempt("transcripts", () => removeUnused({ store, auth, logger, elsewhere: svc.hooks?.engineFilesElsewhere }));
    attempt("attachments", () => attachments?.removeOfSessions?.(accountId, sessionIds, named, () => store.attachmentUses(accountId)));
  };
}
