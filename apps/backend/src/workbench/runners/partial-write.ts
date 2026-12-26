/**
 * The text of a Write to a Markdown file while the model is still writing it: reads the JSON of the tool input as it comes,
 * cut anywhere. Text comes out only when the path is known and is one that is shown.
 */
const ESCAPES: Record<string, string> = { n: "\n", t: "\t", r: "\r", b: "\b", f: "\f", '"': '"', "\\": "\\", "/": "/" };
/** Keys and tokens have these characters only; the end of the text waits, so that none is cut into two events (errors.ts). */
const OPEN_END = /[A-Za-z0-9_.-]{1,512}$/;

export class PartialWrite {
  private depth = 0;
  private inString = false;
  private escape: string | null = null;
  private high = "";
  private isKey = true;
  private key = "";
  private token = "";
  private pathDone = false;
  private path = "";
  private text = "";
  private sent = 0;
  /** Length of what went out: tokens are blanked there as in every event (service.ts), so it is not `sent`. */
  private out = 0;
  constructor(readonly toolUseId: string, private readonly wanted: (file: string) => boolean, private readonly blank: (text: string) => string = (text) => text) {}

  private char(c: string) {
    if (this.isKey) this.token += c;
    else if (this.depth === 1 && this.key === "content") this.text += c;
    else if (this.depth === 1 && this.key === "file_path") this.path += c;
  }
  /** Half of a pair waits for the other half. */
  private unit(c: string) {
    const code = c.charCodeAt(0);
    if (code >= 0xd800 && code < 0xdc00) this.high = c;
    else { this.char(this.high + c); this.high = ""; }
  }
  push(json: string) {
    for (const c of json.split("")) {
      if (this.escape !== null) {
        this.escape += c;
        if (this.escape[0] !== "u") this.char(ESCAPES[c] ?? c), this.escape = null;
        else if (this.escape.length === 5) this.unit(String.fromCharCode(parseInt(this.escape.slice(1), 16) || 0xfffd)), this.escape = null;
      } else if (this.inString) {
        if (c === "\\") this.escape = "";
        else if (c !== '"') this.unit(c);
        else {
          this.inString = false;
          if (this.isKey) this.key = this.token;
          else if (this.depth === 1 && this.key === "file_path") this.pathDone = true;
        }
      } else if (c === '"') this.inString = true, this.token = "";
      else if (c === ":") this.isKey = false;
      else if (c === "," && this.depth === 1) this.isKey = true;
      else if (c === "{" || c === "[") this.depth++, this.isKey = c === "{" && this.depth === 1;
      else if (c === "}" || c === "]") this.depth--;
    }
    return this.take(false);
  }
  end() {
    return this.take(true);
  }
  private take(all: boolean) {
    if (!this.pathDone || !this.wanted(this.path)) return null;
    const until = all ? this.text.length : this.text.length - (OPEN_END.exec(this.text.slice(-512))?.[0].length ?? 0);
    if (until <= this.sent) return null;
    const part = { toolUseId: this.toolUseId, path: this.path, offset: this.out, text: this.blank(this.text.slice(this.sent, until)) };
    this.sent = until;
    this.out += part.text.length;
    return part;
  }
}
