// Keeps the user's key out of what the gateway sends to the engine, which stores error texts in its transcript.
// Nothing else is changed: a key is replaced by the same number of asterisks, so a content-length stays right.
import { Transform, type TransformCallback } from "node:stream";

/** `buf` with every `key` replaced by asterisks; `buf` itself when there is none. */
function withoutKey(buf: Buffer, key: string): Buffer {
  const secret = Buffer.from(key);
  if (!secret.length || !buf.includes(secret)) return buf;
  const out = Buffer.from(buf);
  for (let at = out.indexOf(secret); at >= 0; at = out.indexOf(secret, at + secret.length)) out.fill("*", at, at + secret.length);
  return out;
}

/** How many bytes at the end of `buf` may be the beginning of `secret`. */
function openEnd(buf: Buffer, secret: Buffer): number {
  for (let n = Math.min(secret.length - 1, buf.length); n > 0; n--) if (buf.subarray(buf.length - n).equals(secret.subarray(0, n))) return n;
  return 0;
}

/** Masks a body that comes in pieces; a key may be split between them. */
class KeyMask extends Transform {
  private held: Buffer = Buffer.alloc(0);
  private readonly secret: Buffer;
  constructor(private readonly key: string) {
    super();
    this.secret = Buffer.from(key);
  }
  protected mask(piece: Buffer): void {
    const all = withoutKey(Buffer.concat([this.held, piece]), this.key);
    const cut = all.length - openEnd(all, this.secret);
    this.held = all.subarray(cut);
    if (cut) this.push(all.subarray(0, cut));
  }
  protected release(): void {
    if (this.held.length) this.push(this.held);
    this.held = Buffer.alloc(0);
  }
  override _transform(chunk: Buffer, _encoding: BufferEncoding, done: TransformCallback): void {
    this.mask(chunk);
    done();
  }
  override _flush(done: TransformCallback): void {
    this.release();
    done();
  }
}

// What the model writes is passed on as it is: the user may be working on a file with their own key in it, and
// silently changed characters there would end up in the file.
const MODEL_OUTPUT = /^event: ?content_block_(start|delta|stop)\r?\n$/;
const NAME_LIMIT = 64;

/** Masks an event stream, all but the events with the model's own output. */
class EventKeyMask extends KeyMask {
  private line = ""; // the beginning of the current line, to recognise the event's name and its end
  private modelOutput = false;
  override _transform(chunk: Buffer, _encoding: BufferEncoding, done: TransformCallback): void {
    for (let start = 0; start < chunk.length; ) {
      const newline = chunk.indexOf(10, start);
      const end = newline < 0 ? chunk.length : newline + 1;
      const piece = chunk.subarray(start, end);
      if (this.line.length < NAME_LIMIT) this.line += piece.toString("latin1", 0, NAME_LIMIT);
      if (this.modelOutput) this.push(piece);
      else this.mask(piece);
      if (newline >= 0) {
        if (/^\r?\n$/.test(this.line)) this.modelOutput = false;
        else if (MODEL_OUTPUT.test(this.line)) this.modelOutput = true;
        this.line = "";
      }
      start = end;
    }
    done();
  }
}

export { EventKeyMask, KeyMask, withoutKey };
