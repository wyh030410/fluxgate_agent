/** Finding elements of a page by their words, and looking at a part of it from close up. */
import { AutomationError, HELPERS, PAGE_INFO_SCRIPT, pngSize } from "./automation";

const FOUND_MAX = 20, ZOOM_MAX = 4, ZOOM_WIDTH = 1400;

/** Interactive elements first, then the innermost element around a text; also inside shadow roots. Known refs stay valid. */
const FIND_SCRIPT = (query: any) => String.raw`(() => {
${HELPERS}
  const norm = (s) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim().toLowerCase();
  const query = norm(${JSON.stringify(query)}), words = query.split(' ');
  const rank = (s) => { const t = norm(s); return !t ? 0 : t === query ? 3 : t.includes(query) ? 2 : words.length > 1 && words.every((w) => t.includes(w)) ? 1 : 0; };
  const SKIP = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEMPLATE', 'HEAD']), found = [];
  let seen = 0;
  const add = (el, r, kind) => { found.push({ el, r, kind, at: found.length }); return true; };
  const walk = (node, inControl) => {
    for (const el of node.children) {
      if (++seen > 20000) return;
      if (SKIP.has(el.tagName)) continue;
      const file = isFile(el), shown = file || visible(el), control = el.matches(INTERACTIVE) || file;
      let hit = false;
      if (shown && control) {
        const own = el.tagName === 'INPUT' && !/^(password|checkbox|radio|file)$/i.test(el.type) || el.tagName === 'TEXTAREA' ? el.value : el.tagName === 'SELECT' ? (el.selectedOptions[0] || {}).textContent : '';
        const name = nameOf(el), r = Math.max(rank(name), Math.min(2, Math.max(rank([roleOf(el), name, el.getAttribute('name') || '', el.id, el.getAttribute('placeholder') || ''].join(' ')), rank(own))));
        if (r) hit = add(el, r, 0);
      } else if (shown && !inControl && rank(el.tagName === 'IMG' ? nameOf(el) : el.innerText)) {
        const deeper = [...el.children].some((c) => !SKIP.has(c.tagName) && visible(c) && rank(c.innerText || (c.tagName === 'IMG' ? nameOf(c) : ''))) || !!el.shadowRoot;
        if (!deeper) hit = add(el, rank(el.tagName === 'IMG' ? nameOf(el) : el.innerText), 1);
      }
      if (el.shadowRoot) walk(el.shadowRoot, inControl || control && hit);
      walk(el, inControl || control && hit);
    }
  };
  if (document.body) walk({ children: [document.body] }, false);
  found.sort((x, y) => y.r - x.r || x.kind - y.kind || x.at - y.at);
  const known = new Map([...T.refs].map(([ref, el]) => [el, ref]));
  const list = found.slice(0, ${FOUND_MAX}).map(({ el }) => {
    let ref = known.get(el);
    if (!ref) { ref = 'e' + (++T.n); T.refs.set(ref, el); }
    const b = el.getBoundingClientRect(), off = b.bottom <= 0 || b.top >= innerHeight || b.right <= 0 || b.left >= innerWidth;
    return '- ' + roleOf(el) + ' "' + nameOf(el) + '" [ref=' + ref + ']' + (el.disabled ? ' [disabled]' : '') + (!visible(el) ? ' [hidden]' : off ? ' [scrolled out of view]' : '');
  });
  return { url: location.href, total: found.length, list };
})()`;
export async function findInPage(a: any, sessionId: any, query: any, { expect }: any) {
  const page = await a.page(sessionId);
  await a.assertUnchanged(page, expect);
  const r = await a.evalWorld(page, FIND_SCRIPT(query));
  a.assertStillOn(page, expect, r.url);
  page.snapshotEpoch = page.navEpoch;
  return r;
}

const BOX_SCRIPT = (ref: any, selector: any) => String.raw`(() => {
${HELPERS}
  const r = resolve(${JSON.stringify(ref)}, ${JSON.stringify(selector)});
  if (r.error) return r;
  r.el.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' });
  const b = r.el.getBoundingClientRect();
  return { x: b.left, y: b.top, width: b.width, height: b.height, desc: describe(r.el) };
})()`;
const VIEW_SCRIPT = "({ width: innerWidth, height: innerHeight, left: scrollX, top: scrollY })";
/** `region`: pixels of the last picture that preview_screenshot returned. */
export async function zoom(a: any, sessionId: any, { ref = null, selector = null, region }: any, { expect }: any) {
  const page = await a.page(sessionId);
  await a.assertUnchanged(page, expect);
  let box, view = await a.evalWorld(page, VIEW_SCRIPT);
  if (region) {
    const shot = page.shot;
    if (!shot || shot.navEpoch !== page.navEpoch) throw new AutomationError("need_target", "take a preview_screenshot of this page first: the region is given in pixels of that picture");
    if (shot.view.width !== view.width || shot.view.height !== view.height || shot.view.left !== view.left || shot.view.top !== view.top)
      throw new AutomationError("need_target", "the page was scrolled or changed its size since the last screenshot; take a new one");
    const k = view.width / shot.width;
    box = { x: region.x * k, y: region.y * k, width: region.width * k, height: region.height * k, desc: null };
  } else {
    if (ref && page.snapshotEpoch !== page.navEpoch) throw a.targetError("unknown_ref", ref, selector);
    box = await a.evalWorld(page, BOX_SCRIPT(ref, selector));
    if (box?.error) throw a.targetError(box.error, ref, selector);
    // Scrolling to it may have moved the page.
    view = await a.evalWorld(page, VIEW_SCRIPT);
  }
  const pad = box.desc ? 8 : 0, x = Math.max(0, box.x - pad), y = Math.max(0, box.y - pad);
  const width = Math.min(view.width, box.x + box.width + pad) - x, height = Math.min(view.height, box.y + box.height + pad) - y;
  if (!(width >= 1 && height >= 1)) throw new AutomationError("not_found", box.desc ? `${box.desc} has no visible area` : `the region lies outside the picture (${page.shot.width}x${page.shot.height})`);
  const metrics = await page.cdp.send("Page.getLayoutMetrics").catch(() => null), density = (metrics?.layoutViewport?.clientWidth / metrics?.cssLayoutViewport?.clientWidth) || 1;
  const scale = Math.min(ZOOM_MAX, ZOOM_WIDTH / width, ZOOM_WIDTH / height) / density;
  // A clip counts from the top of the document.
  const shot = await page.cdp.send("Page.captureScreenshot", { format: "png", captureBeyondViewport: false, clip: { x: x + view.left, y: y + view.top, width, height, scale } });
  if (!shot?.data) throw new AutomationError("page_error", "the browser returned no image");
  const info = await a.evalMain(page, PAGE_INFO_SCRIPT);
  a.assertStillOn(page, expect, info.url);
  const size = pngSize(shot.data);
  return { data: shot.data, desc: box.desc, url: info.url, width: size?.width ?? Math.round(width * scale), height: size?.height ?? Math.round(height * scale), times: Math.round((size?.width ?? width) / width * 10) / 10 };
}
