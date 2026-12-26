// Find in the open conversation. The text of the conversation is searched, not the page: long conversations keep only
// the rows near the viewport on the page. Marks are drawn on what is there (WorkbenchFindBar.vue).
import { fn_L2e } from "@/shared/lib/crossSession.js";
import { fn_M2e } from "@/shared/lib/toolSummaries.js";
import { markdownToText } from "@/vendor/codemirror.js";

/** Characters of a tool result that its card shows at first. */
export const TOOL_RESULT_SHOWN = 4000;
export const FIND_TARGET = Symbol("workbench-find-target");
const GAP = "\0";

/** Lower case without changing the length, and any white space as a space, so that positions stay valid. */
export function foldText(text) {
  const lower = text.toLowerCase();
  return (lower.length === text.length ? lower : [...text].map((c) => { const l = c.toLowerCase(); return l.length === c.length ? l : c; }).join("")).replace(/\s/g, " ");
}
/** Where `query` (folded) occurs in `text` (folded), without overlaps. */
export function occurrences(text, query) {
  const out = [];
  if (query) for (let at = text.indexOf(query); at >= 0; at = text.indexOf(query, at + query.length)) out.push(at);
  return out;
}

/** The result text as the card shows it: images are pictures there. */
export const shownResult = (result) => (result?.images?.length ? result.content.split("\n").filter((line) => line !== "[image]").join("\n") : result?.content ?? "");

function toolText(tool) {
  const input = fn_M2e(tool), lines = (hunks) => hunks.flatMap((hunk) => hunk.lines.map((line) => line.text));
  const body = input.type === "command" ? [input.command] : input.type === "diff" ? lines(input.hunks) : input.type === "content" ? input.text.split("\n") : input.type === "fields" ? input.fields.map((field) => field.value) : [];
  return { head: fn_L2e(tool).primary, body: [...body, shownResult(tool.result).slice(0, TOOL_RESULT_SHOWN)].join(GAP) };
}

/**
 * Index of the rows of the transcript (kinds "item", "tool", "group"). `matches(rows, query)` lists every occurrence in
 * order as { id, nth, tool, open }: the nth occurrence in the item `id`; `open`: only an open tool card shows it.
 */
export function createFinder(noticeText = (item) => item.text ?? "") {
  let cache = new Map();
  function textOf(item, next) {
    const key = item.type === "tool" ? `${item.status}:${item.result?.content.length ?? -1}:${item.input ? 1 : 0}` : item.text ?? "", known = cache.get(item.id);
    if (known?.key === key) { next.set(item.id, known); return known; }
    let head = "", body = "";
    if (item.type === "tool") ({ head, body } = toolText(item));
    else if (item.type === "assistant") head = markdownToText(item.text);
    else if (item.type === "user") head = item.text;
    else if (item.type === "notice") head = noticeText(item);
    const entry = { key, head: foldText(head), body: foldText(body) };
    next.set(item.id, entry);
    return entry;
  }
  return {
    matches(rows, query) {
      const q = foldText(query), out = [], next = new Map();
      const add = (item) => {
        const { head, body } = textOf(item, next), tool = item.type === "tool", inHead = q ? occurrences(head, q).length : 0, all = inHead + (q && body ? occurrences(body, q).length : 0);
        for (let nth = 0; nth < all; nth++) out.push({ id: item.id, nth, tool, open: nth >= inHead });
      };
      for (const row of rows) {
        if (row.kind === "group") row.tools.forEach(add);
        else if (row.kind === "tool") add(row.tool);
        else if (row.kind === "item" && ["user", "assistant", "notice"].includes(row.item.type)) add(row.item);
      }
      cache = next;
      return out;
    },
  };
}

const BLOCKS = new Set("P LI UL OL TD TH TR TABLE PRE DIV H1 H2 H3 H4 H5 H6 BLOCKQUOTE DD".split(" "));
const skipped = (el) => el.tagName === "BUTTON" || el.getAttribute("aria-hidden") === "true" || el.classList.contains("wb-md-code__bar") || el.classList.contains("wb-math");
/** The occurrences of `query` below the elements marked data-find of `root`, as ranges in reading order. */
export function rangesIn(root, query) {
  const q = foldText(query), nodes = [];
  let text = "";
  const walk = (el) => {
    for (const child of el.childNodes) {
      if (child.nodeType === 3) { nodes.push({ node: child, at: text.length }); text += child.data; }
      else if (child.nodeType === 1 && !skipped(child)) {
        if (child.tagName === "BR") { text += "\n"; continue; }
        const block = BLOCKS.has(child.tagName);
        if (block) text += GAP;
        walk(child);
        if (block) text += GAP;
      }
    }
  };
  for (const part of root.querySelectorAll("[data-find]")) {
    if (part.closest("[data-find-id]") !== root) continue;
    text += GAP;
    walk(part);
  }
  let i = 0;
  const place = (offset) => {
    while (nodes[i + 1] && nodes[i + 1].at <= offset) i++;
    return nodes[i];
  };
  return occurrences(foldText(text), q).map((at) => {
    const range = root.ownerDocument.createRange(), from = place(at);
    range.setStart(from.node, at - from.at);
    const to = place(at + q.length - 1);
    range.setEnd(to.node, Math.min(to.node.length, at + q.length - to.at));
    return range;
  });
}
