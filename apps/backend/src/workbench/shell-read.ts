/** The text of a command cut into commands and words the way Bash, PowerShell and cmd.exe do it. */
export type Dialect = "sh" | "ps" | "cmd";
/** `raw`: nothing in the heredoc is replaced; `here`: the word after "<<<". */
export type Command = { words: string[]; piped: boolean; heredoc?: string; raw?: boolean; here?: string };
export type Item = Command | "open" | "close";
/** A piece of a value that the text does not tell. */
export const UNKNOWN = "\0";

type Doc = { end: string; tabs: boolean; raw: boolean; length: number };
/** The "<<END" at `i`, if one stands there ("<<<" is none). */
function docAt(text: string, i: number): Doc | null {
  if (text[i + 1] !== "<" || text[i + 2] === "<" || text[i - 1] === "<") return null;
  const m = /^<<(-?)[ \t]*(['"\\]?)([A-Za-z_][\w.-]*)['"]?/.exec(text.slice(i, i + 200));
  return m && { end: m[3], tabs: !!m[1], raw: !!m[2], length: m[0].length };
}
/** The lines of a heredoc after the line end at `at`, and the line end after its last line. */
function docBody(text: string, at: number, doc: Doc) {
  const lines: string[] = [];
  let to = at, closed = false;
  while (!closed && to < text.length) {
    const end = text.indexOf("\n", to + 1), stop = end < 0 ? text.length : end, line = text.slice(to + 1, stop).replace(/\r$/, "");
    to = stop;
    (doc.tabs ? line.trimStart() : line) === doc.end ? closed = true : lines.push(line);
  }
  return { to, closed, body: lines.join("\n") };
}
/** What a shell runs while it reads a heredoc whose end word is not quoted: $(...) and `...`. */
function substitutions(body: string): string {
  const out: string[] = [];
  for (let i = 0; i < body.length; i++) {
    if (body[i] === "\\") i++;
    else if (body[i] === "$" && body[i + 1] === "(" && body[i + 2] !== "(") { const end = afterGroup(body, i + 1, "sh"); out.push(body.slice(i, end)), i = end - 1; }
    else if (body[i] === "`") { const end = body.indexOf("`", i + 1); if (end < 0) break; out.push(`$(${body.slice(i + 1, end)})`), i = end; }
  }
  return out.join(" ");
}
/** The command without the text that is only data: heredocs, unless a shell reads them. */
export function withoutData(command: string): string {
  if (!command.includes("<<")) return command;
  const lines = command.split("\n"), out: string[] = [];
  for (let i = 0; i < lines.length; i++) {
    out.push(lines[i]);
    const at = lines[i].indexOf("<<"), doc = at < 0 ? null : docAt(lines[i], at);
    if (!doc || /(?:^|[\s|;&(/])(?:ba|z|da|k)?sh\b[^|;&]*$/.test(lines[i].slice(0, at).slice(-300)) || /\|\s*(?:\S+\s+){0,3}(?:ba|z|da|k)?sh\b/.test(lines[i].slice(at, at + 300))) continue;
    let end = i + 1;
    while (end < lines.length && (doc.tabs ? lines[end].trimStart() : lines[end]).replace(/\r$/, "") !== doc.end) end++;
    // Without its end it is read as it stands.
    if (end >= lines.length) return [...out, ...lines.slice(i + 1)].join("\n");
    const run = doc.raw ? "" : substitutions(lines.slice(i + 1, end).join("\n"));
    if (run) out.push(run);
    i = end;
  }
  return out.join("\n");
}
/** The index after the quoted text that starts at `i`. */
export function afterQuote(text: string, i: number, dialect: Dialect): number {
  const q = text[i];
  for (let j = i + 1; j < text.length; j++) {
    const c = text[j];
    if (c === q) {
      if (dialect === "ps" && text[j + 1] === q) { j++; continue; }
      return j + 1;
    }
    if (q === '"' && dialect === "sh" && c === "\\" || q === '"' && dialect === "ps" && c === "`") j++;
    else if (q === '"' && dialect !== "cmd" && c === "$" && text[j + 1] === "(") j = afterGroup(text, j + 1, dialect) - 1;
  }
  return text.length;
}
/** The index after the bracket that closes the one at `i`. */
export function afterGroup(text: string, i: number, dialect: Dialect): number {
  const close = text[i] === "(" ? ")" : text[i] === "{" ? "}" : "]", open = text[i];
  let depth = 0;
  const docs: Doc[] = [];
  for (let j = i; j < text.length; j++) {
    const c = text[j], doc = c === "<" && dialect === "sh" ? docAt(text, j) : null;
    if (doc) docs.push(doc), j += doc.length - 1;
    else if (c === "\n" && docs.length) for (const one of docs.splice(0)) j = docBody(text, j, one).to;
    else if (c === '"' || c === "'" && dialect !== "cmd") j = afterQuote(text, j, dialect) - 1;
    else if (c === (dialect === "sh" ? "\\" : dialect === "ps" ? "`" : "^")) j++;
    else if (c === open) depth++;
    else if (c === close && --depth === 0) return j + 1;
  }
  return text.length;
}
/** The parts of `text` between separators that stand outside quotes and brackets. */
export function splitTop(text: string, sep: string): string[] {
  const out: string[] = [];
  let from = 0;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '"' || c === "'") i = afterQuote(text, i, "ps") - 1;
    else if (c === "`") i++;
    else if (c === "(" || c === "{" || c === "[") i = afterGroup(text, i, "ps") - 1;
    else if (c === sep) out.push(text.slice(from, i)), from = i + 1;
  }
  return [...out, text.slice(from)];
}

export function read(text: string, dialect: Dialect): Item[] {
  const items: Item[] = [], pending: { doc: Doc; of: number }[] = [];
  let words: string[] = [], cur = "", has = false, piped = false, drop: boolean | "here" = false, here: string | undefined;
  const endWord = () => {
    if (has) drop ? (drop === "here" && (here = cur), drop = false) : words.push(cur);
    cur = "", has = false;
  };
  const endCommand = (pipe = false) => {
    endWord();
    drop = false;
    if (words.length) items.push(here === undefined ? { words, piped } : { words, piped, here }), words = [], piped = pipe;
    else if (pipe) piped = true;
    here = undefined;
  };
  const take = (to: number) => (cur += text.slice(at, to), has = true, at = to - 1);
  let at = 0;
  for (; at < text.length; at++) {
    const c = text[at], next = text[at + 1];
    if (dialect === "ps" && c === "@" && (next === "'" || next === '"') && /^\s*\n/.test(text.slice(at + 2, at + 80))) {
      const end = text.indexOf(`\n${next}@`, at), stop = end < 0 ? text.length : end, body = text.slice(text.indexOf("\n", at) + 1, stop);
      cur += next + body.split(next).join(next + next) + next, has = true, at = end < 0 ? text.length : end + 2;
    } else if (c === '"' || c === "'" && dialect !== "cmd") take(afterQuote(text, at, dialect));
    else if (c === "\\" && dialect === "sh" || c === "`" && dialect === "ps") {
      const cut = /^\r?\n/.exec(text.slice(at + 1, at + 3));
      cut ? at += cut[0].length : take(Math.min(at + 2, text.length));
    } else if (c === "^" && dialect === "cmd") {
      const cut = /^\r?\n/.exec(text.slice(at + 1, at + 3));
      cut ? at += cut[0].length : (cur += next ?? "", has = true, at++);
    } else if (c === "`" && dialect === "sh") {
      const end = text.indexOf("`", at + 1);
      take(end < 0 ? text.length : end + 1);
    } else if (c === "$" && (next === "(" || next === "{") && dialect !== "cmd") cur += c, at++, take(afterGroup(text, at, dialect));
    else if (dialect === "ps" && c === "<" && next === "#") {
      const end = text.indexOf("#>", at);
      at = end < 0 ? text.length : end + 1;
    } else if (c === "#" && !has && dialect !== "cmd") {
      const end = text.indexOf("\n", at);
      at = (end < 0 ? text.length : end) - 1;
    } else if (c === "\n") {
      endCommand(piped && !words.length && !has);
      for (const { doc, of } of pending.splice(0)) {
        const { to, body } = docBody(text, at, doc), owner = items[of], run = doc.raw ? "" : substitutions(body);
        at = to;
        if (owner && typeof owner !== "string") owner.heredoc = body, owner.raw = doc.raw;
        if (run) items.push("open", ...read(run, "sh"), "close");
      }
    } else if (/\s/.test(c)) endWord();
    else if (c === ";" && dialect !== "cmd") endCommand();
    else if (c === "|") next === "|" ? (at++, endCommand()) : (next === "&" && at++, endCommand(true));
    else if (c === "&") {
      if (next === ">") endWord(), at++, text[at + 1] === ">" && at++, drop = true;
      else if (next === "&") at++, endCommand();
      else if (dialect === "ps" && !has && !words.length) words.push("&");
      else endCommand();
    } else if (c === "<" || c === ">") {
      if (/^[\d*]$/.test(cur)) cur = "", has = false;
      endWord();
      if (next === "(" && dialect === "sh") { cur = UNKNOWN, has = true, at = afterGroup(text, at + 1, dialect) - 1; continue; }
      const doc = dialect === "sh" ? docAt(text, at) : null;
      if (doc) pending.push({ doc, of: items.length }), at += doc.length - 1;
      else if (dialect === "sh" && text.startsWith("<<<", at)) at += 2, drop = "here";
      else {
        while (/[<>&|]/.test(text[at + 1] ?? "")) at++;
        // "2>&1" names no file.
        text[at] === "&" && /[\d-]/.test(text[at + 1] ?? "") ? at++ : drop = true;
      }
    } else if (c === "(") {
      // The parameters of a function are no command, what follows them on the line is one.
      if (dialect === "ps" && /^param$/i.test(cur) && words.every((w) => w[0] === "[")) words = [], cur = "", has = false, at = afterGroup(text, at, dialect) - 1;
      else if (dialect === "ps") /^[a-z]+$/i.test(cur) && endWord(), take(afterGroup(text, at, dialect));
      else if (dialect === "sh" && has && /[=!@*+?]$/.test(cur) || dialect === "cmd" && !has && /^in$/i.test(words.at(-1) ?? "")) take(afterGroup(text, at, dialect));
      else if (next === ")") words = [], cur = "", has = false, at++;
      else endCommand(), items.push("open");
    } else if (c === ")") endCommand(), dialect !== "ps" && items.push("close");
    else if (dialect === "ps" && c === "{") {
      if (cur !== "@") endWord(), take(afterGroup(text, at, dialect)), endWord();
      else take(afterGroup(text, at, dialect));
    } else if (dialect === "ps" && c === "}") endCommand();
    else cur += c, has = true;
  }
  endCommand();
  return items;
}
