// The app's own tools for pages (the panel and the browser extension) and files in words: key below workbenchChat.tool.page.

type Input = Record<string, unknown> | null | undefined;
type Translate = (key: string) => string;

const NAMES: Record<string, string> = {
  start: "start", stop: "stop", list: "list", logs: "logs", fetch: "request",
  navigate: "open", snapshot: "read", read_page: "read", screenshot: "screenshot", console: "console", network: "network",
  click: "click", fill: "fill", scroll: "scroll", press_key: "key", hover: "hover", drag: "drag", resize: "resize",
  wait: "wait", tabs: "tabs", list_tabs: "tabs", eval: "script", find: "find", zoom: "zoom", upload: "upload"
};
const MOVES = ["back", "forward", "reload"];
const TAB_ACTIONS: Record<string, string> = { new: "tabNew", select: "tabSelect", close: "tabClose" };
/** Which part of the input says what it is about. References like e12 say nothing to the user. */
const DETAILS: Record<string, string[]> = {
  start: ["name"], stop: ["name"], logs: ["name"], request: ["url"], open: ["url"], tabNew: ["url"], click: ["selector"],
  fill: ["selector"], hover: ["selector"], scroll: ["selector"], zoom: ["selector"], drag: ["fromSelector"], key: ["key"],
  resize: ["preset"], wait: ["text", "textGone", "url"], find: ["query"], script: ["script"], network: ["filter"]
};

/** What a call of such a tool does, and with what; null for every other tool. */
export function pageTool(name: string | null | undefined, input?: Input): { verb: string; detail: string } | null {
  if (name === "mcp__fluxgate_files__send_file") return { verb: "sendFile", detail: (Array.isArray(input?.files) ? input.files : [input?.files]).filter((f) => typeof f === "string").join(", ") };
  if (name === "mcp__fluxgate_files__create_document") return { verb: "openDocument", detail: typeof input?.title === "string" ? input.title.trim() : "" };
  const own = /^mcp__(?:fluxgate_preview__preview_|fluxgate-browser__)(\w+)$/.exec(name ?? "")?.[1];
  let verb = own && Object.hasOwn(NAMES, own) ? NAMES[own] : null;
  if (!verb) return null;
  const text = (key: string) => typeof input?.[key] === "string" ? (input[key] as string).trim() : "";
  if (verb === "open") {
    const move = text("direction") || text("url");
    if (MOVES.includes(move)) return { verb: move, detail: "" };
  }
  if (verb === "tabs") verb = TAB_ACTIONS[text("op")] ?? verb;
  if (verb === "resize" && input?.width && input.height) return { verb, detail: `${input.width}×${input.height}` };
  if (verb === "upload" && Array.isArray(input?.files)) return { verb, detail: input.files.join(", ") };
  return { verb, detail: (DETAILS[verb] ?? []).map(text).find(Boolean) ?? "" };
}

/** The tool in words for a sentence or a label; null for every other tool. */
export function pageToolLabel(name: string | null | undefined, t: Translate, input?: Input, active = false): string | null {
  const tool = pageTool(name, input);
  return tool && t(`workbenchChat.tool.page.${tool.verb}.${active ? "active" : "done"}`);
}
