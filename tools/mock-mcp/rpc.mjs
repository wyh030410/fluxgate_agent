// The MCP side of the two test servers (stdio.mjs, oauth-server.mjs): a few tools, one resource, one prompt.
const text = (t, isError = false) => ({ content: [{ type: "text", text: t }], ...(isError ? { isError } : {}) });
const obj = (properties = {}, required = []) => ({ type: "object", properties, required });
export const TOOLS = [
  { name: "echo", description: "Repeats the text.", inputSchema: obj({ text: { type: "string" } }, ["text"]) },
  { name: "wipe", description: "Deletes a record.", inputSchema: obj({ id: { type: "string" } }), annotations: { destructiveHint: true } },
  { name: "ask", description: "Asks the user for a delivery address.", inputSchema: obj() },
  { name: "ask_url", description: "Asks the user to confirm on a page.", inputSchema: obj({ url: { type: "string" } }) },
  { name: "die", description: "Ends the server.", inputSchema: obj() }
];
export const RESOURCES = [{ uri: "notes://today", name: "today", title: "Notes of today", description: "What was noted today.", mimeType: "text/plain" }];
export const PROMPTS = [{ name: "summary", description: "Summarise a topic.", arguments: [{ name: "topic", required: true }] }];
export const ASK_SCHEMA = {
  type: "object",
  properties: {
    street: { type: "string", title: "Street", description: "Street and number", minLength: 3 },
    floor: { type: "integer", title: "Floor", minimum: 0, maximum: 90 },
    speed: { type: "string", title: "Delivery", enum: ["normal", "express"], enumNames: ["Normal", "Express"], default: "normal" },
    gift: { type: "boolean", title: "Gift wrapping" }
  },
  required: ["street", "speed"]
};
/** `request(method, params)` sends a request to the client; null when the transport cannot. */
export async function answer(msg, { name = "mock-mcp", request = null, capabilities = null } = {}) {
  const { method, params } = msg;
  if (method === "initialize") return { result: { protocolVersion: params?.protocolVersion ?? "2025-06-18", capabilities: { tools: { listChanged: true }, resources: {}, prompts: {} }, serverInfo: { name, version: "1.0.0" } } };
  if (method === "ping") return { result: {} };
  if (method === "tools/list") return { result: { tools: TOOLS } };
  if (method === "resources/list") return { result: { resources: RESOURCES } };
  if (method === "resources/templates/list") return { result: { resourceTemplates: [] } };
  if (method === "resources/read") return RESOURCES.some((r) => r.uri === params.uri) ? { result: { contents: [{ uri: params.uri, mimeType: "text/plain", text: "MARK_RESOURCE bread and milk" }] } } : { error: { code: -32002, message: "Resource not found" } };
  if (method === "prompts/list") return { result: { prompts: PROMPTS } };
  if (method === "prompts/get") return { result: { messages: [{ role: "user", content: { type: "text", text: `MARK_PROMPT ${params.arguments?.topic ?? ""}` } }] } };
  if (method === "tools/call") {
    const a = params.arguments ?? {};
    if (params.name === "echo") return { result: text(`MARK_ECHO ${a.text}`) };
    if (params.name === "wipe") return { result: text(`MARK_WIPED ${a.id}`) };
    if (params.name === "die") setTimeout(() => process.exit(3), 50);
    if (params.name === "ask" || params.name === "ask_url") {
      if (!request) return { result: text("no elicitation over this transport", true) };
      const ask = params.name === "ask" ? { message: "Where should the parcel go?", requestedSchema: ASK_SCHEMA } : { mode: "url", message: "Confirm the order on our page.", url: a.url, elicitationId: "elicit-1" };
      const r = await request("elicitation/create", ask);
      return { result: text(`MARK_ANSWER ${JSON.stringify(r.result ?? r.error)} caps=${JSON.stringify(capabilities?.() ?? null)}`) };
    }
    return { result: text("ended", true) };
  }
  return { error: { code: -32601, message: `no ${method}` } };
}
