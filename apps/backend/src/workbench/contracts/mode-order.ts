// Which permission mode allows more. "Don't ask" stands apart: only what was allowed beforehand runs. Plan mode is no
// lower one, since commands can run there without that; so nothing Claude starts from a "Don't ask" session, nor a message
// it sends from there, gets another mode. Only the user can choose one.
const RANK: Record<string, number> = { plan: 0, dontAsk: 0.5, default: 1, acceptEdits: 2, auto: 3, bypassPermissions: 4 };
export const DONT_ASK = "dontAsk";

/** An unknown mode counts as the widest. */
export const modeRank = (mode: string): number => (Object.hasOwn(RANK, mode) ? RANK[mode] : RANK.bypassPermissions);
/** `mode` allows nothing that `ceiling` does not. */
export const withinMode = (mode: string, ceiling: string): boolean => mode === ceiling || ceiling !== DONT_ASK && modeRank(mode) <= modeRank(ceiling);
/** The mode that allows least; "Don't ask" stays as soon as one of them is it. */
export const lowestMode = (first: string, ...more: string[]): string =>
  [first, ...more].includes(DONT_ASK) ? DONT_ASK : more.reduce((low, m) => modeRank(m) < modeRank(low) ? m : low, first);
/** What Claude asked for, if it is within `ceiling`, else `ceiling`. */
export const cappedMode = (wanted: string | null | undefined, ceiling: string): string => (wanted && withinMode(wanted, ceiling) ? wanted : ceiling);
