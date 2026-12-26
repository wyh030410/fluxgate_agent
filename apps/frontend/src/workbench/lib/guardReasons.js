// The command and folder check (apps/backend/src/workbench/guards.ts) writes its reasons in English: the model reads them
// too. Here they get the words of the interface. A backend test compares this list with the reasons in the source.
const KEYS = {
  'Recursive delete with --no-preserve-root': 'deleteSystem',
  'Recursive delete of a drive root, the home folder or a system folder': 'deleteSystem',
  'Recursive delete': 'deleteRecursive',
  'Forced delete with a wildcard': 'deleteWildcard',
  'find that deletes files': 'deleteFind',
  'Force push or remote branch delete': 'gitForcePush',
  'git reset --hard discards changes': 'gitReset',
  'git clean deletes untracked files': 'gitClean',
  'Discards uncommitted changes': 'gitDiscard',
  'Force-deletes a branch': 'gitBranch',
  'Deletes stashed changes': 'gitStash',
  'Rewrites git history or refs': 'gitHistory',
  'Formats a drive': 'format',
  'Disk partitioning or formatting tool': 'partition',
  'Writes raw data to a disk device': 'rawDisk',
  'Overwrites a disk device': 'rawDisk',
  'Raw write with dd': 'rawWrite',
  'Changes the boot configuration': 'boot',
  'Deletes shadow copies or backups': 'backupDelete',
  'Backup / shadow copy administration': 'backupAdmin',
  'Wipes free disk space': 'wipeFree',
  'Securely erases files': 'erase',
  'Changes the Windows registry': 'registry',
  'Shuts down or restarts the computer': 'shutdown',
  'Kills processes by name': 'killName',
  'Kills every process': 'killAll',
  'Recursive permission / ownership change': 'permissions',
  'Changes system configuration': 'system',
  'Publishes a package': 'publish',
  'Deletes Docker data': 'docker',
  'Runs dynamically built code': 'dynamicCode',
  'Changes files through .NET': 'dotnet',
  'Starts a program as administrator': 'admin',
  'Fork bomb': 'forkBomb',
  'Runs a script downloaded from the network': 'networkScript',
  'Catastrophic command': 'catastrophic'
};
const PREFIX = /^(?:Needs a separate confirmation: |Blocked by the workbench safety check: (?:only files inside the workspace may be read here\. )?)/;
const PATHS = [
  [/^Reads outside the workspace: (.+?)(?: \([^()]*\)| \([^()]*\([^()]*\)[^()]*\))?$/, 'readOutside'],
  [/^Writes outside the workspace(?: \(through a link\))?: (.+)$/, 'writeOutside'],
  [/^Command writes outside the workspace: (.+)$/, 'commandOutside'],
  [/^Path resolves outside the workspace: (.+)$/, 'resolvesOutside']
];
export const GUARD_REASONS = Object.keys(KEYS);

/** The reason in the user's language, or null when the text is not one of the check's own. */
export function guardReason(text, t) {
  const reason = text?.trim().replace(PREFIX, '');
  if (!reason) return null;
  if (reason === 'Path is outside allowed working directories') return t('workbenchApproval.guard.outsideFolders');
  // Auto mode's check gave no answer (apps/backend/src/workbench/runners/one-time-passes.ts).
  if (reason === 'The auto mode check could not be reached, so you decide.') return t('workbenchApproval.guard.unchecked');
  // After several refusals in a row (or many in a session) the engine asks instead of refusing once more.
  const refusals = /^(\d+) (?:consecutive )?actions were blocked(?: this session)?\. Please review the transcript/.exec(reason);
  if (refusals) return t('workbenchApproval.guard.manyRefusals', { n: refusals[1] });
  for (const [pattern, key] of PATHS) {
    const found = pattern.exec(reason);
    if (found) return t(`workbenchApproval.guard.${key}`, { path: found[1] === '(cd outside the workspace)' ? 'cd' : found[1] });
  }
  const parts = reason.split('; ');
  if (!parts.every(part => KEYS[part])) return null;
  return [...new Set(parts.map(part => t(`workbenchApproval.guard.${KEYS[part]}`)))].join(t('workbenchApproval.guard.join'));
}
