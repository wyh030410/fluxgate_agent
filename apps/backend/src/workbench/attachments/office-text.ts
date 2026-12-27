// The text of an attached Excel (.xlsx) or PowerPoint (.pptx) file, for the model. Only the parts that hold text are read;
// nothing is run, no link is followed. What a part really unpacks to is counted, not what the file says about itself.
import path from "node:path";
import JSZip from "jszip";
import { WorkbenchError } from "../errors";

const OFFICE_MIME: Record<string, string> = {
  ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ".pptx": "application/vnd.openxmlformats-officedocument.presentationml.presentation"
};
const officeMime = (name: string): string | undefined => OFFICE_MIME[path.extname(name).toLowerCase()];

const MAX_ENTRIES = 2000, MAX_PART = 20 * 1024 * 1024, MAX_TOTAL = 40 * 1024 * 1024;
const MAX_ROWS = 500, MAX_COLUMNS = 100, MAX_CHARS = 40_000;

const corrupt = (detail: string) => new WorkbenchError("ATTACHMENT_CORRUPT", "document could not be converted", { detail });
const tooLarge = () => new WorkbenchError("ATTACHMENT_TOO_LARGE", "document unpacks to more than can be read");
const pause = () => new Promise<void>((resolve) => setImmediate(resolve));

/** The parts of the package by name; names are compared without case, as Office does. */
class Parts {
  private total = 0;
  private constructor(private readonly files: Map<string, JSZip.JSZipObject>) {}
  static async open(data: Buffer): Promise<Parts> {
    const zip = await JSZip.loadAsync(data).catch((err) => { throw corrupt(String(err?.message ?? err)); });
    const files = Object.values(zip.files);
    if (files.length > MAX_ENTRIES) throw tooLarge();
    return new Parts(new Map(files.filter((f) => !f.dir).map((f) => [f.name.toLowerCase(), f])));
  }
  /** null: there is no such part. */
  async read(name: string): Promise<string | null> {
    const file = this.files.get(name.toLowerCase());
    if (!file) return null;
    const bytes = await new Promise<Buffer>((resolve, reject) => {
      const chunks: Buffer[] = [], stream = file.nodeStream();
      let size = 0, over = false;
      stream.on("data", (chunk: Buffer) => {
        if (over) return;
        size += chunk.length;
        this.total += chunk.length;
        if (size > MAX_PART || this.total > MAX_TOTAL) {
          over = true;
          chunks.length = 0;
          stream.pause();
          reject(tooLarge());
        } else chunks.push(chunk);
      }).on("error", (err: Error) => reject(corrupt(err.message))).on("end", () => resolve(Buffer.concat(chunks)));
    });
    await pause();
    try {
      return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    } catch {
      throw corrupt(`${name} is not UTF-8`);
    }
  }
  async need(name: string): Promise<string> {
    const text = await this.read(name);
    if (text === null) throw corrupt(`${name} is missing`);
    return text;
  }
}

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };
/** The five standard entities and the numeric ones; anything else stays as it is written. */
const decode = (text: string) => text.includes("&") ? text.replace(/&(?:#(\d{1,7})|#x([\da-f]{1,6})|(amp|lt|gt|quot|apos));/gi, (whole, dec, hex, name) => {
  if (name) return ENTITIES[name] ?? whole;
  const code = dec ? Number(dec) : parseInt(hex, 16);
  return code > 0 && code <= 0x10ffff && !(code >= 0xd800 && code <= 0xdfff) ? String.fromCodePoint(code) : "\ufffd";
}) : text;
/** An attribute of a tag; `name` is a piece of a regular expression. */
function attribute(raw: string, name: string): string | undefined {
  const found = new RegExp(`(?:^|\\s)${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`).exec(raw);
  return found ? decode(found[1] ?? found[2] ?? "") : undefined;
}
const REL_ID = "[\\w.-]+:id"; // r:id, whatever the prefix is; the plain id is another number

interface Visitor {
  /** `name` without its prefix. */
  open?(name: string, attributes: string): void;
  close?(name: string): void;
  text?(text: string): void;
}
/** Goes through the tags once, never back. `done` ends it early. Lets other work run in between. */
async function walk(xml: string, visit: Visitor, done = () => false): Promise<void> {
  let at = 0;
  for (let n = 1; !done(); n++) {
    if (n % 20_000 === 0) await pause();
    const lt = xml.indexOf("<", at), text = lt < 0 ? xml.slice(at) : xml.slice(at, lt);
    if (text) visit.text?.(decode(text));
    if (lt < 0) return;
    const upTo = (mark: string, from: number) => {
      const end = xml.indexOf(mark, from);
      if (end < 0) throw corrupt("a tag is not closed");
      return end;
    };
    if (xml.startsWith("<!--", lt)) at = upTo("-->", lt + 4) + 3;
    else if (xml.startsWith("<?", lt)) at = upTo("?>", lt) + 2;
    else if (xml.startsWith("<![CDATA[", lt)) {
      const end = upTo("]]>", lt);
      visit.text?.(xml.slice(lt + 9, end));
      at = end + 3;
    } else if (xml[lt + 1] === "!") throw corrupt("a document type is not allowed");
    else {
      let end = lt + 1;
      for (let quote = ""; ; end++) {
        const c = xml[end];
        if (c === undefined) throw corrupt("a tag is not closed");
        if (quote) { if (c === quote) quote = ""; }
        else if (c === '"' || c === "'") quote = c;
        else if (c === ">") break;
      }
      at = end + 1;
      const closing = xml[lt + 1] === "/", alone = xml[end - 1] === "/";
      const inside = xml.slice(lt + (closing ? 2 : 1), alone ? end - 1 : end), blank = inside.search(/\s/);
      const name = (blank < 0 ? inside : inside.slice(0, blank)).replace(/^.*:/, "");
      if (!closing) visit.open?.(name, blank < 0 ? "" : inside.slice(blank));
      if (closing || alone) visit.close?.(name);
    }
  }
}

/** Relations of a part to other parts of the same package, by id. */
async function relations(parts: Parts, folder: string, rels: string): Promise<Map<string, string>> {
  const out = new Map<string, string>();
  await walk(await parts.need(rels), {
    open(name, raw) {
      const id = attribute(raw, "Id"), target = attribute(raw, "Target");
      if (name !== "Relationship" || !id || !target || attribute(raw, "TargetMode") === "External") return;
      out.set(id, target.startsWith("/") ? path.posix.normalize(target).slice(1) : path.posix.join(folder, target));
    }
  });
  return out;
}

/** Collects lines up to the limit of the whole text. */
class Output {
  readonly lines: string[] = [];
  readonly left: string[] = [];
  private room = MAX_CHARS;
  get full(): boolean {
    return this.room <= 0;
  }
  /** False when the line did not fit completely; what fits of it is kept. */
  add(line: string): boolean {
    const fits = line.length < this.room;
    if (this.room > 0) this.lines.push(fits ? line : line.slice(0, this.room - 1).replace(/[\ud800-\udbff]$/, ""));
    this.room = fits ? this.room - line.length - 1 : 0;
    return fits;
  }
  toString(): string {
    return [...this.lines, ...(this.left.length ? [`[Only a part of this file is included: ${this.left.join("; ")}.]`] : [])].join("\n");
  }
}
const oneLine = (text: string) => text.replace(/[\t\r\n\u2028\u2029]+/g, " ");
/** Names for the note at the end; a file can have very many or very long ones. */
const listed = (names: string[]) => names.slice(0, 20).map((n) => JSON.stringify(n.slice(0, 60))).join(", ") + (names.length > 20 ? ` and ${names.length - 20} more` : "");

// ── Excel ──
/** "elapsed": hours that go on after 24. */
type DateStyle = "date" | "time" | "elapsed" | null;
function dateStyle(id: number, code: string | undefined): DateStyle {
  if (code === undefined) return id === 46 ? "elapsed" : (id >= 18 && id <= 21) || id === 45 || id === 47 ? "time" : (id >= 14 && id <= 22) || (id >= 27 && id <= 36) || (id >= 50 && id <= 58) ? "date" : null;
  if (/\[[hms]+\]/i.test(code)) return "elapsed";
  const bare = code.replace(/"[^"]*"|\[[^\]]*\]|\\.|_.|\*./g, "").split(";")[0]!.toLowerCase();
  if (/general/.test(bare) || !/[ymdhs]/.test(bare)) return null;
  return !/[yd]/.test(bare) && /[hs]/.test(bare) ? "time" : "date";
}
/** A date as Excel counts it: days, with the time as the fraction. */
function dateText(value: number, style: DateStyle, from1904: boolean): string | null {
  if (!style || !(value >= 0) || value >= 2_958_466) return null;
  // A time of day is often stored with its date, which Excel does not show then.
  const seconds = style === "time" ? Math.round(value * 86_400) % 86_400 : Math.round(value * 86_400), two = (n: number) => String(n).padStart(2, "0");
  if (style !== "date" || seconds < 86_400) return `${two(Math.floor(seconds / 3600))}:${two(Math.floor(seconds / 60) % 60)}:${two(seconds % 60)}`;
  // Excel has a 29 February 1900, which there was not: from March on the days are one less.
  const start = from1904 ? Date.UTC(1904, 0, 1) : Date.UTC(1899, 11, value < 60 ? 31 : 30);
  const [day, time] = new Date(start + seconds * 1000).toISOString().split(/[TZ.]/);
  return time === "00:00:00" ? day! : `${day} ${time}`;
}
const columnOf = (ref: string) => [...(/^[A-Z]{1,3}/.exec(ref)?.[0] ?? "")].reduce((n, c) => n * 26 + c.charCodeAt(0) - 64, 0);
/** Characters that XML cannot hold, as Excel writes them. */
const excelText = (text: string) => text.replace(/_x([\dA-Fa-f]{4})_/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)));

async function sharedStrings(xml: string): Promise<string[]> {
  const out: string[] = [];
  let item = "", inText = false, phonetic = false;
  await walk(xml, {
    open(name) { if (name === "si") item = ""; else if (name === "t") inText = true; else if (name === "rPh") phonetic = true; },
    text(text) { if (inText && !phonetic) item += text; },
    close(name) { if (name === "si") out.push(excelText(item)); else if (name === "t") inText = false; else if (name === "rPh") phonetic = false; }
  });
  return out;
}
/** What each cell style shows its numbers as. */
async function cellStyles(xml: string): Promise<DateStyle[]> {
  const codes = new Map<number, string>(), ids: number[] = [];
  let inCells = false;
  await walk(xml, {
    open(name, raw) {
      if (name === "cellXfs") inCells = true;
      else if (name === "numFmt" && attribute(raw, "numFmtId")) codes.set(Number(attribute(raw, "numFmtId")), attribute(raw, "formatCode") ?? "");
      else if (name === "xf" && inCells) ids.push(Number(attribute(raw, "numFmtId") ?? 0));
    },
    close(name) { if (name === "cellXfs") inCells = false; }
  });
  return ids.map((id) => dateStyle(id, codes.get(id)));
}

async function workbookText(parts: Parts, out: Output): Promise<void> {
  const sheets: { name: string; id: string }[] = [], hidden: string[] = [];
  let from1904 = false;
  await walk(await parts.need("xl/workbook.xml"), {
    open(name, raw) {
      if (name === "workbookPr") from1904 = /^(1|true|on)$/.test(attribute(raw, "date1904") ?? "");
      else if (name === "sheet") {
        const title = oneLine(attribute(raw, "name") ?? "");
        if (/^(visible)?$/.test(attribute(raw, "state") ?? "")) sheets.push({ name: title, id: attribute(raw, REL_ID) ?? "" });
        else hidden.push(title);
      }
    }
  });
  const targets = await relations(parts, "xl", "xl/_rels/workbook.xml.rels");
  const strings = await sharedStrings(await parts.read("xl/sharedStrings.xml") ?? "");
  const styles = await cellStyles(await parts.read("xl/styles.xml") ?? "");
  const missing: string[] = [];
  for (const { name, id } of sheets) {
    const target = targets.get(id);
    if (!target) throw corrupt(`sheet ${name} is missing`);
    if (!/^xl\/worksheets\/[^/]+\.xml$/i.test(target)) continue; // a chart on a sheet of its own
    if (out.full) { missing.push(name); continue; }
    const xml = await parts.need(target);
    if (out.lines.length) out.add("");
    if (!out.add(`Sheet: ${name}`)) { missing.push(name); continue; }
    await sheetText(xml, name, out);
  }
  if (missing.length) out.left.push(`sheets not included: ${listed(missing)}`);
  if (hidden.length) out.left.push(`hidden sheets not included: ${listed(hidden)}`);

  async function sheetText(sheet: string, name: string, to: Output): Promise<void> {
    let row = 0, column = 0, written = 0, cells: string[] = [], cut = 0, wide = false;
    let type = "", style = 0, value = "", reading = false, phonetic = false, formula = false, unsaved = 0;
    const show = () => {
      if (type === "s") return strings[Number(value)] ?? "";
      if (type === "b") return value.trim() ? (value.trim() === "1" ? "TRUE" : "FALSE") : "";
      if (type === "str" || type === "inlineStr") return excelText(value);
      const number = Number(value);
      if (type === "e" || type === "d" || !value.trim() || !Number.isFinite(number)) return value;
      // 15 digits, as Excel shows them: 0.1 + 0.2 is stored as 0.30000000000000004.
      return dateText(number, styles[style] ?? null, from1904) ?? String(Number(number.toPrecision(15)));
    };
    await walk(sheet, {
      open(tag, raw) {
        if (tag === "row") { row = Number(attribute(raw, "r")) || row + 1; column = 0; cells = []; }
        else if (tag === "c") {
          column = columnOf(attribute(raw, "r") ?? "") || column + 1;
          type = attribute(raw, "t") ?? "n";
          style = Number(attribute(raw, "s") ?? 0);
          value = "";
          formula = false;
        } else if (tag === "f") formula = true;
        else if (tag === "v" || tag === "t") reading = true;
        else if (tag === "rPh") phonetic = true;
      },
      text(text) { if (reading && !phonetic) value += text; },
      close(tag) {
        if (tag === "v" || tag === "t") reading = false;
        else if (tag === "rPh") phonetic = false;
        else if (tag === "c") {
          // Programs that write files without calculating leave the result out; Excel puts it in when it saves the file.
          if (formula && !value && type !== "str" && row <= MAX_ROWS) unsaved++;
          const shown = value ? oneLine(show()) : "";
          if (!shown) return;
          if (row > MAX_ROWS) cut ||= MAX_ROWS;
          else if (column > MAX_COLUMNS) wide = true;
          else {
            while (cells.length < column - 1) cells.push("");
            cells[column - 1] = shown;
          }
        } else if (tag === "row" && cells.length) {
          while (++written < row) if (!to.add("")) break;
          if (!to.add(cells.join("\t"))) cut = row;
          cells = [];
        }
      }
    }, () => cut > 0);
    if (cut) to.left.push(`sheet ${listed([name])}: nothing after row ${cut}${to.full ? ", which may be cut off" : ""}`);
    if (wide) to.left.push(`sheet ${listed([name])}: only the first ${MAX_COLUMNS} columns`);
    if (unsaved) to.left.push(`sheet ${listed([name])}: ${unsaved} empty cell(s) with a formula whose result is not in the file`);
  }
}

// ── PowerPoint ──
async function slidesText(parts: Parts, out: Output): Promise<void> {
  const ids: string[] = [];
  await walk(await parts.need("ppt/presentation.xml"), {
    open(name, raw) {
      const id = attribute(raw, REL_ID);
      if (name === "sldId" && id) ids.push(id); // the list of sections names slides too, without r:id
    }
  });
  const targets = await relations(parts, "ppt", "ppt/_rels/presentation.xml.rels");
  for (const [i, id] of ids.entries()) {
    const target = targets.get(id);
    if (!target || !/^ppt\/slides\/[^/]+\.xml$/i.test(target)) throw corrupt(`slide ${i + 1} is missing`);
    const xml = await parts.need(target);
    let line = "", inText = false, fallback = 0, cut = !out.add(`${i ? "\n" : ""}Slide ${i + 1}`);
    await walk(xml, {
      open(name) {
        if (name === "Fallback") fallback++; // the same again, for programs that cannot show it
        else if (name === "t") inText = true;
        else if (name === "br") line += "\n";
      },
      text(text) { if (inText && !fallback) line += text; },
      close(name) {
        if (name === "Fallback") fallback--;
        else if (name === "t") inText = false;
        else if (name === "p") {
          if (line.trim() && !out.add(line)) cut = true;
          line = "";
        }
      }
    }, () => cut);
    if (cut) {
      out.left.push(`nothing after slide ${i + 1} of ${ids.length}, which may be cut off`);
      return;
    }
  }
}

/** Throws ATTACHMENT_CORRUPT or ATTACHMENT_TOO_LARGE when the file cannot be read. */
async function officeText(data: Buffer, name: string): Promise<string> {
  const parts = await Parts.open(data), out = new Output();
  await (officeMime(name) === OFFICE_MIME[".xlsx"] ? workbookText : slidesText)(parts, out);
  return `[Text taken from the attached file ${name}. The file itself is not in a folder you can edit.]\n${out}`;
}

export { officeMime, officeText };
