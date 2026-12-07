// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { TerminalManager } from "./manager";
import { TerminalTicketStore } from "./tickets";

function createTerminalService(opts) {
  let tickets = new TerminalTicketStore(opts.tickets), manager = new TerminalManager({ ...opts.manager, onClosed: (id) => tickets.revokeTerminal(id) });
  return {
    manager,
    tickets,
    sessions: opts.sessions,
    remotePlan: opts.remotePlan,
    closeForSession: (sessionId2) => manager.closeForSession(sessionId2, "session_archived"),
    shutdown: (timeoutMs) => manager.shutdown(timeoutMs)
  };
}
function sessionResolverFromService(getService) {
  return (accountId, sessionId2) => {
    let s = getService().getSession(accountId, sessionId2);
    return {
      accountId,
      sessionId: s.id,
      runnerKind: s.runnerKind,
      sshEnvironmentId: s.sshEnvironmentId,
      cwd: s.cwd,
      authMode: s.authMode,
      archived: !!s.archivedAt || s.live.state === "archived"
    };
  };
}

export { createTerminalService, sessionResolverFromService };
