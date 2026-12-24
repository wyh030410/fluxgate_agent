/** Permission modes sessions of this kind take (this computer, WSL, SSH); `fallback` = the modes of this computer. */
export function modesOfRunner(info, kind, fallback) {
  const modes = info?.runnerModes?.[kind === 'local' || !kind ? 'local-claude' : kind];
  return modes?.length ? modes : fallback;
}
