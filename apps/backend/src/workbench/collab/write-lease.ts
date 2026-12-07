// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import path96 from "node:path";
function samePath4(a, b, win) {
  let P2 = win ? path96.win32 : path96.posix, norm3 = (p) => {
    let r = P2.resolve(p).replace(/[\\/]+$/, "");
    return win ? r.toLowerCase() : r;
  };
  return norm3(a) === norm3(b);
}
function collabWriteLeaseGroup(deps, accountId, sessionId2) {
  let record4;
  try {
    record4 = deps.getSession(accountId, sessionId2);
  } catch {
    return null;
  }
  let leaderId = record4.startedBySessionId;
  if (leaderId && record4.worktreePath === null && deps.isCollabChild(accountId, sessionId2))
    try {
      let leader = deps.getSession(accountId, leaderId);
      if (samePath4(leader.cwd, record4.cwd, (deps.platform ?? process.platform) === "win32")) return leader.id;
    } catch {
    }
  return record4.id;
}

export { collabWriteLeaseGroup, samePath4 };
