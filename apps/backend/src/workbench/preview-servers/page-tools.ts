/** The preview tools for keys, scrolling, page size, waiting, requests, dragging, tabs and scripts. The site gate of
 *  mcp-tools.ts decides about each: looking needs the site's approval, acting on an external site a question every time (not in bypass). */
import { z } from "zod";
import { asksFor, detectSensitiveAction, isButton, startsWhat } from "../browser/sensitive";
import { classifyBrowserTarget, isOwnNetwork, siteKeyOf2 } from "../browser/site-policy";
import { redactSecrets } from "../errors";
import { AutomationError, originKey } from "./automation";
import { controls, drag, focused, hover, parseKey, pointOf, pressKey, probeDrag, runScript, scroll, waitFor } from "./page-actions";
import { findInPage, zoom } from "./page-find";
import { checkUploadFiles, giveFiles, probeField } from "./page-upload";
import { formatRequest, hasFailed, requestsOf, shownUrl } from "./page-network";

const PAGE_TOOL_NAMES = ["preview_scroll", "preview_press_key", "preview_hover", "preview_drag", "preview_resize", "preview_wait", "preview_network", "preview_tabs", "preview_eval", "preview_find", "preview_zoom", "preview_upload"];
const PAGE_READ_ONLY = ["preview_wait", "preview_network", "preview_find", "preview_zoom"];
const SIZES: Record<string, any> = { mobile: { width: 375, height: 812, mobile: true }, tablet: { width: 768, height: 1024, mobile: true }, desktop: null };
const BODY_MAX = 2e4, WAIT_MAX = 30;

const PAGE_DESCRIPTIONS = {
  preview_scroll: "Scroll the page, or the scrollable area under an element, with the mouse wheel; with only a ref or selector, bring that element into view. Says where the area is now and whether it moved.",
  preview_press_key: "Press a key or a shortcut in the page (Enter, Tab, Escape, ArrowDown, PageDown, a, ctrl+a, shift+Tab), sent to the focused element. Use preview_fill for text. Clipboard shortcuts are not available.",
  preview_hover: "Move the mouse over an element without clicking, for menus and tooltips that open on hover.",
  preview_drag: "Drag one element onto another with the left mouse button (sortable lists, sliders, drop areas).",
  preview_resize: "Give the page another size to check a responsive layout: a preset (mobile 375x812 with touch and a phone's user agent, tablet 768x1024, desktop for the pane's own size) or width and height; colorScheme sets prefers-color-scheme. The size stays until it is changed; go back to desktop when you are done. Reload when the page picks its layout while loading.",
  preview_wait: "Wait until text appears (text), disappears (textGone) or the address contains something (url), or for some seconds. Use it instead of guessing a time.",
  preview_network: "List the requests of the page in the session's browser pane with method, status, type and time, or read the body of one response (requestId from the list). failedOnly shows errors and 4xx / 5xx.",
  preview_tabs: "The tabs of the session's browser pane: list, new (optionally with a url, to keep the page that is open), select or close (tab number from the list). The other preview tools act on the selected tab.",
  preview_eval: "Run JavaScript in the page and return the value of the last expression (top-level await works). For checking and debugging, not for changing the app: edit the source for that. On an external site the user sees the whole script and decides each time, unless permissions are bypassed.",
  preview_find: "Find elements of the page by their words (label, text, placeholder, name) and get refs for preview_click / preview_fill / preview_zoom / preview_upload. Buttons, links and fields come first, then texts, at most 20. Quicker than a snapshot of a long page; file fields are found even when the page hides them.",
  preview_zoom: "Look at a part of the page from close up, up to 4 times its size: an element (ref or selector), or a region in pixels of the last preview_screenshot (x, y, width, height).",
  preview_upload: "Put files of the session folder into a file field of the page (ref or selector of the field, its label or the area around it). The user sees the files and the site and decides each time, also on local pages. The page may send the files as soon as it has them."
};
const ref = z.string().max(20).optional(), selector = z.string().max(500).optional();
const PAGE_SHAPES = {
  preview_scroll: {
    direction: z.enum(["down", "up", "left", "right"]).optional().describe("Leave out to bring the ref / selector into view"),
    amount: z.number().int().min(1).max(2e4).optional().describe("Pixels; default most of the visible height or width"),
    ref: ref.describe("Element ref from preview_snapshot"), selector: selector.describe("CSS selector, when there is no ref")
  },
  preview_press_key: {
    key: z.string().min(1).max(40).describe("Key name or shortcut, e.g. Enter, ArrowDown, ctrl+a"),
    repeat: z.number().int().min(1).max(50).optional().describe("How many times (default 1)")
  },
  preview_hover: { ref: ref.describe("Element ref from preview_snapshot"), selector: selector.describe("CSS selector, when there is no ref") },
  preview_drag: {
    fromRef: ref.describe("Ref of the element to drag"), fromSelector: selector.describe("CSS selector of it, when there is no ref"),
    toRef: ref.describe("Ref of the element to drop it on"), toSelector: selector.describe("CSS selector of it, when there is no ref")
  },
  preview_resize: {
    preset: z.enum(["mobile", "tablet", "desktop"]).optional(),
    width: z.number().int().min(200).max(4e3).optional().describe("Needs height"), height: z.number().int().min(200).max(4e3).optional().describe("Needs width"),
    colorScheme: z.enum(["light", "dark"]).optional()
  },
  preview_wait: {
    text: z.string().min(1).max(500).optional(), textGone: z.string().min(1).max(500).optional(), url: z.string().min(1).max(1e3).optional(),
    seconds: z.number().min(0.1).max(WAIT_MAX).optional().describe(`At most ${WAIT_MAX}; default 10 with a condition, 1 without`)
  },
  preview_network: {
    filter: z.string().max(200).optional().describe("Only requests whose address contains this"), failedOnly: z.boolean().optional(),
    limit: z.number().int().min(1).max(200).optional(), requestId: z.string().max(20).optional().describe("Read the body of this response, e.g. n12")
  },
  preview_tabs: {
    op: z.enum(["list", "new", "select", "close"]), tab: z.number().int().min(1).max(200).optional().describe("Tab number from the list, for select and close"),
    url: z.string().min(1).max(4e3).optional().describe("For new: an absolute URL or a file of the project")
  },
  preview_eval: { script: z.string().min(1).max(1e4) },
  preview_find: { query: z.string().min(1).max(200).describe("Words to look for, e.g. Sign in, search, file") },
  preview_zoom: {
    ref: ref.describe("Element ref from preview_snapshot or preview_find"), selector: selector.describe("CSS selector, when there is no ref"),
    x: z.number().min(0).max(2e4).optional().describe("Left edge in pixels of the last screenshot; needs y, width and height"), y: z.number().min(0).max(2e4).optional(),
    width: z.number().min(1).max(2e4).optional(), height: z.number().min(1).max(2e4).optional()
  },
  preview_upload: {
    ref: ref.describe("Ref of the file field from preview_find or preview_snapshot"), selector: selector.describe("CSS selector, when there is no ref"),
    files: z.array(z.string().min(1).max(1e3)).min(1).max(10).describe("Paths relative to the session folder")
  }
};

const isExternal = (url: any) => classifyBrowserTarget(url).kind === "external";
/** What a script has to have to press, fill in or send something: a call that does it, or a way to hide one. Reading ".clickable" or "onclick" is none. */
const ACTS = /(?<![\w#-])click(?![\w-])|dispatch|(?<![\w#=\-"'])(?:requestS|s)ubmit(?![\w-])|\btrigger\b|\bfire\b|\btap\b|\.on\w+\s*\(|\beval\b|\bFunction\b|\bimport\b|atob|fromCharCode|\\[ux]|\]\s*\(|\$\(|\bfetch\b|XMLHttpRequest|sendBeacon|\.(?:value|checked|innerHTML|src|href)\s*=(?!=)|\blocation\s*=(?!=)|\blocation\s*\.\s*(?:assign|replace)\b/;
/** Scripts and buttons that lead to a purchase, an account or a CAPTCHA stay with the user (sensitive.ts). A script that only reads touches none of them. */
function scriptTouches(page: any, script: any) {
  const at = { url: page.page.url, frameUrls: page.page.frameUrls }, find = (target: any, gesture = "click") => detectSensitiveAction({ gesture, target, page: at });
  const held = find({ tag: "div" });
  if (held?.kind === "captcha" || !ACTS.test(script)) return held?.kind === "captcha" ? held : null;
  // What the script looks for: its texts and patterns.
  for (const [, text] of script.matchAll(/(?=["'`/]([^"'`/\n]{2,80})["'`/])/g)) {
    const kind = asksFor(text.replace(/\\[bsw][+*]?/g, " "));
    if (kind) return { kind, evidence: "script" };
  }
  for (const label of page.labels ?? []) {
    const hit = find(label);
    if (hit) return hit;
  }
  // Links and other elements stand on nearly every page: only what they say as a whole counts.
  for (const text of page.texts ?? []) {
    const kind = startsWhat(text);
    if (kind) return { kind, evidence: "label" };
  }
  for (const form of page.forms ?? []) {
    const hit = find({ tag: "button", ...form });
    if (hit) return hit;
  }
  return find({ tag: "button", formFields: page.fields ?? [] });
}
const SENSITIVE: Record<string, string> = { purchase: "buying something", payment_details: "payment details", account_creation: "creating an account", captcha: "a CAPTCHA" };

/** `h`: the shared pieces of mcp-tools.ts. */
function pageToolHandlers(toolkit: any, ctx: any, h: any) {
  const { ok, fail, signalsOf, expectOf, formatConsole } = h, sid = ctx.sessionId, a = () => toolkit.automation;
  const consoleText = (entries: any) => {
    const errors = entries.filter((e: any) => e.level === "error" || e.level === "exception" || e.level === "dialog");
    return `Console after: ${formatConsole(errors.length ? errors : entries.slice(-10))}`;
  };
  const read = async (tool: any, action: any, step: any, call: any) => {
    const pc = await a().pageContext(sid);
    return { pc, blocked: await toolkit.siteCheck(ctx, call, { tool, input: {}, url: pc.url, page: signalsOf(pc), action, step }), expect: expectOf(pc) };
  };
  /** An embedded frame of another site under the pointer: its site has to be allowed as well. */
  const readTarget = async (tool: any, target: any, words: any, kind: any, call: any) => {
    const gate = await read(tool, "read the page", { kind }, call);
    if (gate.blocked) return gate;
    const p = await pointOf(a(), sid, target, true);
    if (p.frame) gate.blocked = await toolkit.frameSiteCheck(ctx, call, { tool, input: {}, page: signalsOf(p.context), action: words(p.desc), step: { kind } }, p.context, p.frame);
    return { ...gate, frame: p.frame, expect: expectOf(p.context, p.frame) };
  };
  return {
    preview_scroll: async ({ direction, amount, ref, selector }: any, call: any) => {
      if (!direction && !ref && !selector) return fail("Give a direction, or a ref / selector to bring into view.");
      const gate = await read("preview_scroll", "scroll the page", { kind: "scroll" }, call);
      if (gate.blocked) return gate.blocked;
      const r = await scroll(a(), sid, { ref, selector, direction, amount }, { expect: gate.expect });
      const where = `${r.box === "page" ? "Page" : r.box} at ${r.at.top} of ${r.at.maxTop} px down${r.at.maxLeft ? `, ${r.at.left} of ${r.at.maxLeft} px right` : ""}`;
      return ok(direction ? `${r.moved ? `Scrolled ${direction}` : `Nothing moved: it cannot scroll further ${direction} here`}. ${where}.` : `${r.desc} is in view. ${where}.`);
    },
    preview_hover: async ({ ref, selector }: any, call: any) => {
      if (!ref && !selector) return fail("Give a ref from preview_snapshot or a CSS selector.");
      const gate = await readTarget("preview_hover", { ref, selector }, (desc: any) => `move the mouse over ${desc}`, "hover", call);
      if (gate.blocked) return gate.blocked;
      const r = await hover(a(), sid, { ref, selector }, { expect: gate.expect, frame: (gate as any).frame });
      return ok(`The mouse is over ${r.desc}.\n${consoleText(r.newConsole)}`);
    },
    preview_press_key: async ({ key: raw, repeat }: any, call: any) => {
      const key = parseKey(raw), times = repeat ?? 1, probe = await focused(a(), sid), on = probe.desc ?? "the page";
      const label = times > 1 ? `${key.label} × ${times}` : key.label;
      // Enter and Space press the focused button, so they are judged like Enter; elsewhere Space is a character or scrolls.
      const presses = key.key === "Enter" || key.submits && (probe.frame ? probe.inFrame.some((f: any) => isButton(f.target)) : isButton(probe.target));
      const req = { tool: "preview_press_key", input: { text: presses ? "Enter" : key.label }, target: probe.target, page: signalsOf(probe.page), action: `press ${label} on ${on}`, step: probe.desc ? { kind: "key", text: label, target: probe.desc } : { kind: "key_page", text: label } };
      const blocked = probe.frame ? await toolkit.frameSiteCheck(ctx, call, req, probe.page, probe.frame, probe.inFrame) : await toolkit.siteCheck(ctx, call, { ...req, url: probe.page.url });
      if (blocked) return blocked;
      const r = await pressKey(a(), sid, key, { times, desc: probe.desc, expect: expectOf(probe.page, probe.frame) });
      return ok(`Pressed ${label} on ${on}.${r.url ? ` Page: ${r.url}` : ""}\n${consoleText(r.newConsole)}`);
    },
    preview_drag: async ({ fromRef, fromSelector, toRef, toSelector }: any, call: any) => {
      const from = { ref: fromRef, selector: fromSelector }, to = { ref: toRef, selector: toSelector };
      const pc = await a().pageContext(sid);
      let p;
      try {
        p = await probeDrag(a(), sid, from, to);
      } catch (err) {
        // What is on a page is not told before the page may be read.
        if (isExternal(pc.url)) return fail("The two elements could not be found on this page; take a snapshot first.");
        throw err;
      }
      if (p.frame) return fail("One of the elements is inside an embedded frame. Open the frame's address with preview_navigate and drag there.");
      const blocked = await toolkit.siteCheck(ctx, call, { tool: "preview_drag", input: {}, url: p.page.url, target: p.target, page: signalsOf(p.page), action: `drag ${p.desc} to ${p.toDesc}`, step: { kind: "drag", target: p.desc, text: p.toDesc } });
      if (blocked) return blocked;
      const r = await drag(a(), sid, from, to, { desc: p.desc, toDesc: p.toDesc, expect: expectOf(p.page) });
      return ok(`Dragged ${r.desc} to ${r.toDesc}.${r.url ? ` Page: ${r.url}` : ""}\n${consoleText(r.newConsole)}`);
    },
    preview_resize: async ({ preset, width, height, colorScheme }: any, call: any) => {
      if (preset && (width || height)) return fail("Give a preset or width and height, not both.");
      if (!width !== !height) return fail("width and height go together.");
      if (!preset && !width && !colorScheme) return fail("Give a preset, width and height, or a colorScheme.");
      const gate = await read("preview_resize", "change the size of the page", { kind: "resize" }, call);
      if (gate.blocked) return gate.blocked;
      const page = await a().page(sid);
      await a().assertUnchanged(page, gate.expect);
      const size = preset ? SIZES[preset] : width ? { width, height, mobile: false } : undefined;
      await page.cdp.emulate({ ...size !== undefined ? { size } : {}, ...colorScheme ? { colorScheme } : {} });
      await new Promise((r) => setTimeout(r, 200));
      const now = await a().evalWorld(page, "({ url: location.href, w: innerWidth, h: innerHeight })");
      a().assertStillOn(page, gate.expect, now.url);
      return ok(`The page is ${now.w}x${now.h}${size === null ? " (the size of the pane)" : size?.mobile ? ", with touch and a phone's user agent; reload if the page picks its layout while loading" : ""}${colorScheme ? `; colour scheme ${colorScheme}` : ""}.`);
    },
    preview_wait: async ({ text, textGone, url, seconds }: any, call: any) => {
      const gate = await read("preview_wait", "wait for the page", { kind: "wait" }, call);
      if (gate.blocked) return gate.blocked;
      const conditional = text !== undefined || textGone !== undefined || url !== undefined, r = await waitFor(a(), sid, { text, textGone, url, seconds: seconds ?? (conditional ? 10 : 1) }, { expect: gate.expect, signal: call.signal });
      const after = `${(r.ms / 1e3).toFixed(1)} s`;
      return r.conditional ? r.met ? ok(`It happened after ${after}.`) : fail(`It did not happen within ${after}. Look at the page with preview_snapshot.`) : ok(`Waited ${after}.`);
    },
    preview_network: async ({ filter, failedOnly, limit, requestId }: any, call: any) => {
      const gate = await read("preview_network", "read the requests of the page", { kind: "network" }, call);
      if (gate.blocked) return gate.blocked;
      const page = await a().page(sid);
      await a().assertUnchanged(page, gate.expect);
      const own = requestsOf(page, gate.expect.origin);
      if (requestId) {
        const entry = own.find((e: any) => e.id === requestId);
        if (!entry) return fail(`No request ${requestId} of this page; list the requests again.`);
        if (entry.frameDocument && originKey(entry.url) !== gate.expect.origin) return fail("That is the page of an embedded frame from another site; open its address with preview_navigate to read it.");
        if (entry.error || !entry.done) return fail(`${formatRequest(entry)}\nThere is no body to read.`);
        let body;
        try {
          body = await page.cdp.send("Network.getResponseBody", { requestId: entry.cdpId });
        } catch {
          return fail(`${formatRequest(entry)}\nThe browser no longer has this body; reload the page and list the requests again.`);
        }
        a().assertStillOn(page, gate.expect, (await a().pageContext(sid)).url);
        if (body.base64Encoded) return ok(`${formatRequest(entry)}\n(${Buffer.byteLength(body.body ?? "", "base64")} bytes of ${entry.mimeType || "binary data"})`);
        const shown = redactSecrets(String(body.body ?? ""));
        return ok(`${formatRequest(entry)} ${entry.mimeType}\n\n${shown.length > BODY_MAX ? `${shown.slice(0, BODY_MAX)}\n… (${shown.length - BODY_MAX} more characters)` : shown || "(empty)"}`);
      }
      const list = own.filter((e: any) => (!failedOnly || hasFailed(e)) && (!filter || e.url.includes(filter)));
      if (!list.length) return ok(own.length ? `No matching requests (${own.length} others).` : "No requests recorded. They are recorded from the first preview tool on this tab; reload the page to see all of them.");
      const last = list.slice(-(limit ?? 50));
      return ok(`${list.length > last.length ? `The last ${last.length} of ${list.length} requests:\n` : ""}${last.map(formatRequest).join("\n")}`);
    },
    preview_tabs: async ({ op, tab: number, url }: any, call: any) => {
      const host = a().host;
      if (op === "new") {
        const opened = await host.open(sid, "about:blank", { reuse: false, activate: true });
        if (!url) return ok("Opened an empty tab; it is selected now.");
        const r = /^(back|forward|reload)$|^\//.test(url.trim()) ? fail("A new tab needs an absolute URL or a file of the project.") : await h.navigate({ url }, call);
        // Nothing was opened: the empty tab goes away again.
        r.isError && await host.tab(sid, opened.tabId, "close").catch(() => {
        });
        return r;
      }
      const { tabs, activeTabId } = await host.tabs(sid);
      if (op === "list") {
        const lines = [];
        for (const [i, t] of tabs.entries()) {
          // The address and title of a page that may not be read yet are not told, only its site.
          const readable = !isExternal(t.url) || (await toolkit.evaluate(ctx, { tool: "preview_snapshot", input: {}, url: t.url, action: "read the page" })).verdict === "allow";
          lines.push(`${i + 1}${t.tabId === activeTabId ? " (selected)" : ""}: ${readable ? `${shownUrl(t.url)}${t.title ? ` "${t.title}"` : ""}` : `${siteKeyOf2(t.url)} (not allowed yet)`}`);
        }
        return ok(lines.join("\n") || "No tabs are open.");
      }
      const tab = tabs[(number ?? 0) - 1];
      if (!tab) return fail(`Give a tab number from 1 to ${tabs.length}; list the tabs first.`);
      if (op === "select") {
        await host.tab(sid, tab.tabId, "activate");
        return ok(`Tab ${number} is selected.`);
      }
      // Closing loses what was typed into the page, like reloading it.
      const blocked = await toolkit.siteCheck(ctx, call, { tool: "preview_tabs", input: { action: "reload" }, url: tab.url, page: { url: tab.url, frameUrls: [], doc: null }, opens: {}, action: "close the tab", step: { kind: "close_tab" } });
      if (blocked) return blocked;
      const again = (await host.tabs(sid)).tabs.find((t: any) => t.tabId === tab.tabId);
      if (!again) return fail("The tab is closed already.");
      if (originKey(again.url) !== originKey(tab.url)) return fail("The tab shows another site now, so it was not closed; list the tabs again.");
      await host.tab(sid, tab.tabId, "close");
      return ok(`Closed tab ${number}.`);
    },
    preview_eval: async ({ script }: any, call: any) => {
      const pc = await a().pageContext(sid);
      if (isExternal(pc.url) && !isOwnNetwork(pc.url)) {
        const touched = scriptTouches(await controls(a(), sid), script);
        if (touched) return fail(`Scripts do not run on this page: it has to do with ${SENSITIVE[touched.kind]}, which is left to the user. Read it with preview_snapshot, or ask the user to do that step.`);
      }
      const blocked = await toolkit.siteCheck(ctx, call, { tool: "preview_eval", input: {}, url: pc.url, page: signalsOf(pc), action: `run this script: ${script}`, step: { kind: "script", text: script } });
      if (blocked) return blocked;
      const r = await runScript(a(), sid, script, { expect: expectOf(pc) });
      return (r.failed ? fail : ok)(`${r.failed ? "The script failed: " : ""}${r.text}${originKey(r.url) !== originKey(pc.url) ? `\nThe page went to ${shownUrl(r.url)}.` : ""}\n${consoleText(r.newConsole)}`);
    },
    preview_find: async ({ query }: any, call: any) => {
      const words = query.replace(/\s+/g, " ").trim();
      if (!words) return fail("Give the words to look for.");
      const gate = await read("preview_find", `find ${JSON.stringify(words)} on the page`, { kind: "find", text: words }, call);
      if (gate.blocked) return gate.blocked;
      const r = await findInPage(a(), sid, words, { expect: gate.expect });
      return r.total ? ok(`${r.total > r.list.length ? `The first ${r.list.length} of ${r.total} elements` : r.total === 1 ? "1 element" : `${r.total} elements`} with ${JSON.stringify(words)}:\n${r.list.join("\n")}`) : ok(`Nothing on the page has ${JSON.stringify(words)}. Embedded frames are not searched; try other words or preview_snapshot.`);
    },
    preview_zoom: async ({ ref, selector, x, y, width, height }: any, call: any) => {
      const given = [x, y, width, height].filter((v) => v !== undefined).length, target = !!(ref || selector);
      if (target === given > 0 || given > 0 && given < 4) return fail("Give a ref or selector, or a region with x, y, width and height.");
      const gate = await read("preview_zoom", "take a picture of a part of the page", { kind: "zoom" }, call);
      if (gate.blocked) return gate.blocked;
      const r = await zoom(a(), sid, { ref, selector, region: given ? { x, y, width, height } : null }, { expect: gate.expect });
      return { content: [{ type: "image", data: r.data, mimeType: "image/png" }, { type: "text", text: `${r.desc ?? "The region"} of ${shownUrl(r.url)}, ${r.times} times its size (${r.width}x${r.height}).` }] };
    },
    preview_upload: async ({ ref, selector, files: asked }: any, call: any) => {
      const target = { ref, selector };
      if (!ref && !selector) return fail('Give the ref or selector of the file field; preview_find "file" finds it.');
      const access = () => {
        try {
          return toolkit.opts.readAccess(ctx);
        } catch {
          throw new AutomationError("unavailable", "which files may be read here cannot be told, so nothing was uploaded");
        }
      };
      const files = checkUploadFiles(asked, ctx.root, access()), pc = await a().pageContext(sid);
      const probe = async () => {
        try {
          return await probeField(a(), sid, target);
        } catch (err) {
          // What is on a page is not told before the page may be read.
          if (isExternal(pc.url) && (await toolkit.evaluate(ctx, { tool: "preview_snapshot", input: {}, url: pc.url, page: signalsOf(pc), action: "read the page" })).verdict !== "allow") throw new AutomationError("not_found", "no file field was found there; take a snapshot first");
          throw err;
        }
      };
      const p = await probe();
      if (p.disabled) return fail(`${p.desc} is disabled.`);
      if (p.folder) return fail(`${p.desc} takes a whole folder, which preview_upload does not give. Ask the user to do it.`);
      if (files.length > 1 && !p.multiple) return fail(`${p.desc} takes one file.`);
      const own = await toolkit.projectFiles.owns(sid, p.page.url), names = files.map((f) => f.shown);
      const blocked = await toolkit.siteCheck(ctx, call, {
        tool: "preview_upload", always: true, input: {}, url: p.page.url, shownUrl: own ? decodeURIComponent(new URL(p.page.url).pathname.split("/").slice(2).join("/")) : shownUrl(p.page.url),
        target: p.target, page: signalsOf(p.page), action: `give the page ${names.join(", ")}`, step: { kind: "upload", target: p.desc, files: files.map((f) => ({ name: f.shown, size: f.size })) }
      });
      if (blocked) return blocked;
      // The user took time to answer: the same page, the same field, the same files, the rules as they are now.
      const now = await probe(), what = (q: any) => JSON.stringify([q.target, q.desc, q.multiple, q.page.navEpoch, originKey(q.page.url)]);
      if (what(now) !== what(p)) return fail("The file field changed after the user was asked, so nothing was uploaded; take a new snapshot and try again.");
      const still = checkUploadFiles(asked, ctx.root, access());
      if (JSON.stringify(still) !== JSON.stringify(files)) return fail("A file changed after the user was asked, so nothing was uploaded; try again.");
      const r = await giveFiles(a(), sid, target, files, { expect: expectOf(p.page) });
      return ok(`Gave ${names.join(", ")} to ${p.desc}.${r.held && !r.held.length ? " The field is empty again: the page took them or refused them, so check the page." : ""}${r.url ? ` Page: ${shownUrl(r.url)}` : ""}\n${consoleText(r.newConsole)}`);
    }
  };
}

export { AutomationError, PAGE_DESCRIPTIONS, PAGE_READ_ONLY, PAGE_SHAPES, PAGE_TOOL_NAMES, pageToolHandlers, scriptTouches };
