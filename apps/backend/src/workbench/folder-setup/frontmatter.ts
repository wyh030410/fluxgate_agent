// The head of a skill, command or agent file as the engine (2.1.337) reads it, and what in it would get the engine's
// credential. The engine ends the head at the first "---", also at the end of a line or with text behind it.
const HEAD_RE = /^---\s*\n([\s\S]*?)---\s*\n?/;

export function frontmatter(text: string): { front: string; body: string } {
  const plain = text.replace(/^\uFEFF/, ""), m = plain.indexOf("---", 3) < 0 ? null : HEAD_RE.exec(plain);
  return m ? { front: m[1], body: plain.slice(m[0].length) } : { front: "", body: plain };
}
/** The head has one of these keys in a place where it could count. Written plainly, quoted, or in a form we do not read. */
export function frontmatterHas(text: string, keys: string[]): boolean {
  const { front } = frontmatter(text), name = `["']?(?:${keys.join("|")})["']?\\s*:`;
  return new RegExp(`^\\s*(?:\\?\\s*)?${name}|^\\s*\\{[^]*${name}|^\\s*\\?\\s`, "m").test(front) || /^\s*"[^"\n]*\\[^"\n]*"\s*:/m.test(front);
}

/**
 * Bash commands of a folder go through our script without the credential (shell-prefix.ts). The engine does not use it
 * for PowerShell nor for a program with arguments of its own, and gives no other way to take the credential away.
 */
export const getsCredential = (hook: Record<string, unknown>): boolean =>
  (hook.type === undefined || hook.type === "command") && (hook.args !== undefined || (hook.shell !== undefined && hook.shell !== "bash"));

/** The same for hooks and commands in a skill, command or agent: any mention of another shell or of arguments counts. */
export function ownShell(text: string): { hooks: boolean; commands: boolean } {
  const { front, body } = frontmatter(text), rest = front.replace(/["']?\bshell["']?\s*:\s*(["']?)bash\1\s*(?=[\r\n,}]|$)/g, "");
  const other = /\bshell["']?\s*:|^[\s-]*\?\s|"[^"\n]*\\[xuU][^"\n]*"\s*:/m;
  const hooks = /hooks["']?\s*:|"[^"\n]*\\[xuU][^"\n]*"\s*:|^\s*\?\s/m.test(front);
  return { hooks: hooks && (other.test(rest) || /\bargs["']?\s*:/.test(rest)), commands: other.test(rest) && /!`|```!|!\$/.test(body) };
}
