/** The card the conversation shows for a website Claude opened: address, title and a small picture of the top of the
 *  page. The picture is taken after the tool has answered. It goes to the card alone, never to the model or a log. */
import { pageIsSensitive } from "../browser/sensitive";
import { classifyBrowserTarget } from "../browser/site-policy";

const SHAPE = 315 / 865, WIDTH = 1000, MAX_BYTES = 120_000, URL_MAX = 4000, TITLE_MAX = 300;
/** ms: at least this long after loading, at most this long until the page stands still, for taking it, for the next tool. */
const TIMES = { settle: 500, quiet: 2500, shot: 4000, nextTool: 1200 };

// Fonts and the pictures in sight are there.
const QUIET_SCRIPT = `document.readyState === "complete" && (!document.fonts || document.fonts.status === "loaded") && [...document.images].slice(0, 300).every((i) => { const r = i.getBoundingClientRect(); return i.complete || !r.width || r.top > innerHeight || r.bottom < 0; })`;
// Every field, also in open shadow roots and in frames of the same site. `partly`: not all of the page was looked at.
const FIELDS_SCRIPT = `(() => {
  const fields = [], roots = [document]; let seen = 0, partly = false;
  for (let i = 0; i < roots.length; i++) for (const el of roots[i].querySelectorAll("*")) {
    if (++seen > 60000 || fields.length > 1000) { partly = true; break; }
    if (el.shadowRoot) roots.push(el.shadowRoot);
    if (/^i?frame$/i.test(el.tagName)) { try { el.contentDocument && roots.push(el.contentDocument); } catch {} }
    if (/^(input|select|textarea)$/i.test(el.tagName)) { const a = (n) => String(el.getAttribute(n) || "").slice(0, 200); fields.push({ type: String(el.type || ""), name: a("name"), id: a("id"), autocomplete: a("autocomplete"), placeholder: a("placeholder"), ariaLabel: a("aria-label") }); }
  }
  return { fields, partly };
})()`;

// How much of the width is page, without the scroll bar at its side.
const WIDTH_SCRIPT = `(document.compatMode === "BackCompat" && document.body || document.documentElement).clientWidth / innerWidth`;

const sleep = (ms: number) => new Promise<void>((resolve) => { setTimeout(resolve, ms).unref?.(); });
const within = <T>(work: Promise<T>, ms: number): Promise<T | null> => Promise.race([work, sleep(ms).then(() => null)]);

/** The top of the picture in the shape of the card, small; null when it cannot be made small enough. `share`: the part
 *  of the width that is page; what is beside it is a scroll bar. */
async function cardPicture(shot: Buffer, share = 1): Promise<Buffer | null> {
  const sharp = (await import("sharp")).default, { width: whole = 0, height = 0 } = await sharp(shot).metadata(), width = share > 0.9 && share < 1 ? Math.floor(whole * share) : whole;
  if (width < 50 || height < 20) return null;
  const top = await sharp(shot).extract({ left: 0, top: 0, width, height: Math.min(height, Math.round(width * SHAPE)) }).toBuffer();
  for (const [max, quality] of [[WIDTH, 82], [WIDTH, 60], [700, 50], [500, 35]]) {
    const small = await sharp(top).resize({ width: max, withoutEnlargement: true }).webp({ quality }).toBuffer();
    if (small.length <= MAX_BYTES) return small;
  }
  return null;
}

interface CardOptions {
  automation: any;
  /** The site gate's answer for reading this page now. */
  mayRead: (ctx: any, page: any) => Promise<boolean>;
  /** Writes the card into the conversation. */
  publish?: (ctx: any, card: { toolUseId: string | null; url: string; title: string | null }, picture: Buffer | null) => void;
  log?: (line: string) => void;
}

class PageCards {
  opts: CardOptions;
  times = { ...TIMES };
  pending = new Map<string, Set<{ hurry: () => void; stopped: boolean; done: Promise<void> }>>();
  constructor(opts: CardOptions) {
    this.opts = opts;
  }
  /** A page was opened by its address. `page`: what the gate saw (pageContext); answers at once, the card follows. */
  opened(ctx: any, toolUseId: string | null, at: { url: string; title?: string }, page: any, readable: boolean) {
    if (!this.opts.publish || at.url.length > URL_MAX || classifyBrowserTarget(at.url, { projectRoots: [ctx.root, ...ctx.authorizedDirs] }).kind !== "external") return;
    let hurry = () => {};
    const hurried = new Promise<void>((resolve) => { hurry = resolve; }), job = { hurry, stopped: false, done: Promise.resolve() }, jobs = this.pending.get(ctx.sessionId) ?? new Set();
    const card = { toolUseId, url: at.url, title: readable ? String(at.title ?? "").replace(/\s+/g, " ").trim().slice(0, TITLE_MAX) || null : null };
    job.done = (async () => {
      // What went wrong is not said in words of the page.
      const picture = readable ? await this.picture(ctx, page, hurried).catch((err) => (this.opts.log?.(`no picture of a page: ${err?.code ?? "failed"}`), null)) : null;
      if (job.stopped) return;
      try {
        this.opts.publish!(ctx, card, picture);
      } catch (err: any) {
        this.opts.log?.(`the card of a page was not kept: ${err?.code ?? "failed"}`);
      }
    })().finally(() => { jobs.delete(job); });
    this.pending.set(ctx.sessionId, jobs.add(job));
  }
  /** Before the next tool changes the page: take the picture now instead of waiting for the page to settle. */
  async finish(sessionId: string) {
    const jobs = [...this.pending.get(sessionId) ?? []];
    if (!jobs.length) return;
    for (const job of jobs) job.hurry();
    await within(Promise.all(jobs.map((job) => job.done)), this.times.nextTool);
  }
  /** The session is closed or deleted: nothing more is written. */
  drop(sessionId: string) {
    for (const job of this.pending.get(sessionId) ?? []) job.stopped = true, job.hurry();
    this.pending.delete(sessionId);
  }
  async picture(ctx: any, seen: any, hurried: Promise<void>): Promise<Buffer | null> {
    const a = this.opts.automation, page = await a.page(ctx.sessionId), expect = { navEpoch: seen.navEpoch, origin: new URL(seen.url).origin };
    if (page.tabId !== seen.tabId) return null;
    const end = Date.now() + this.times.quiet;
    let hurry = false;
    void hurried.then(() => { hurry = true; });
    await Promise.race([sleep(this.times.settle), hurried]);
    while (!hurry && Date.now() < end && !await a.evalWorld(page, QUIET_SCRIPT)) await Promise.race([sleep(100), hurried]);
    if (!await this.showable(ctx, page, expect)) return null;
    const shot: any = await within(page.cdp.send("Page.captureScreenshot", { format: "jpeg", quality: 90, captureBeyondViewport: false }), this.times.shot);
    // A form may have come up, or another page, while the picture was taken.
    return shot?.data && await this.showable(ctx, page, expect) ? cardPicture(Buffer.from(shot.data, "base64"), Number(await a.evalWorld(page, WIDTH_SCRIPT))) : null;
  }
  async showable(ctx: any, page: any, expect: any) {
    const a = this.opts.automation;
    await a.assertUnchanged(page, expect);
    const now = await a.contextOf(page), { fields, partly } = await a.evalWorld(page, FIELDS_SCRIPT);
    return !partly && !pageIsSensitive({ url: now.url, frameUrls: now.frameUrls, fields }) && await this.opts.mayRead(ctx, now);
  }
}

export { FIELDS_SCRIPT, MAX_BYTES, PageCards, cardPicture };
