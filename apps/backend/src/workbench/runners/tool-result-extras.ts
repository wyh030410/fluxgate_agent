// What a tool result holds besides its text: the patch of an edit and images (screenshots, an image that was read).
const DIFF_MAX_LINES = 2000, DIFF_MAX_CHARS = 64 * 1024, IMAGES_MAX = 8;

type Block = { type?: string; source?: { type?: string; data?: unknown }; content?: unknown };
type Patch = { oldStart?: unknown; newStart?: unknown; lines?: unknown };
export type DiffHunk = { oldStart: number; newStart: number; lines: string[] };

/** The hunks of an Edit, MultiEdit or Write (`structuredPatch` of the engine), or null. Long patches are cut at a line. */
export function toolResultDiff(result: unknown): DiffHunk[] | null {
  const patch = (result as { structuredPatch?: unknown } | null | undefined)?.structuredPatch;
  if (!Array.isArray(patch)) return null;
  const hunks: DiffHunk[] = [];
  let left = DIFF_MAX_LINES, room = DIFF_MAX_CHARS;
  for (const raw of patch as Patch[]) {
    if (left <= 0 || room <= 0 || !Array.isArray(raw?.lines)) break;
    const lines: string[] = [];
    for (const line of raw.lines) {
      if (typeof line !== "string") return null;
      if (left <= 0 || room < line.length) { left = 0; break; }
      left -= 1, room -= line.length;
      lines.push(line);
    }
    if (lines.length > 0) hunks.push({ oldStart: Math.max(0, Number(raw.oldStart) || 0), newStart: Math.max(0, Number(raw.newStart) || 0), lines });
  }
  return hunks.length > 0 ? hunks : null;
}

/** The base64 data of the images in the content of a tool result. */
export function toolResultImages(content: unknown): string[] {
  if (!Array.isArray(content)) return [];
  return (content as Block[]).filter((b) => b?.type === "image" && b.source?.type === "base64" && typeof b.source.data === "string" && b.source.data).slice(0, IMAGES_MAX).map((b) => b.source!.data as string);
}
