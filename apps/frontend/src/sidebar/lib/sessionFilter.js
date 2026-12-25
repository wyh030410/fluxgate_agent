// What the session list shows, by state and by where a session runs.
export const STATUSES = ['all', 'running', 'waiting', 'done'];
export const ENVIRONMENTS = ['all', 'local', 'wsl', 'ssh'];

export const statusOf = session => ['running', 'starting', 'stopping'].includes(session.state) ? 'running' : session.state === 'waiting_approval' ? 'waiting' : 'done';

export const environmentOf = session => ['wsl', 'ssh'].includes(session.runnerKind) ? session.runnerKind : 'local';

/** The environments there is a choice between: none while every session runs in the same place. */
export function environmentsOf(sessions, chosen) {
  const used = new Set(sessions.map(environmentOf));
  if (chosen !== 'all') used.add(chosen);
  return used.size > 1 || chosen !== 'all' ? ENVIRONMENTS.filter(value => value === 'all' || used.has(value)) : [];
}

/** Null when everything is shown. A session stays while one that it started fits, so that this one can be reached. */
export function sessionFilter({ status = 'all', environment = 'all' }, childrenByParent) {
  if (status === 'all' && environment === 'all') return null;
  const fits = session => (status === 'all' || statusOf(session) === status) && (environment === 'all' || environmentOf(session) === environment);
  const shown = (session, seen) => {
    if (seen.has(session.id)) return false;
    seen.add(session.id);
    return fits(session) || (childrenByParent.get(session.id) ?? []).some(child => shown(child, seen));
  };
  return session => shown(session, new Set());
}
