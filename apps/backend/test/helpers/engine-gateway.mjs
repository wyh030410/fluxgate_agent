// A Messages API on 127.0.0.1 for tests that run the real built-in Claude Code. It keeps every request, so a test can
// see what the engine still sends. `reply(prompt)` may give the text of an answer. The prompt "WRITE <file> <text>" makes the model call the Write tool.
import http from "node:http";

const textOf = (content) => typeof content === "string" ? content : content.map((c) => c.type === "text" ? c.text : `<${c.type}>`).join("\n");

export async function startEngineGateway({ reply = () => null } = {}) {
  const requests = [];
  let n = 0;
  const server = http.createServer((req, res) => {
    let raw = "";
    req.on("data", (d) => raw += d).on("end", async () => {
      const json = (status, body) => { res.writeHead(status, { "content-type": "application/json" }); res.end(JSON.stringify(body)); };
      if (!req.url.includes("/messages")) return json(404, {});
      if (req.url.includes("count_tokens")) return json(200, { input_tokens: 100 });
      const body = JSON.parse(raw), messages = body.messages ?? [], last = messages.findLast((m) => m.role === "user");
      const main = !!body.tools?.length, prompt = textOf(last?.content ?? "").replace(/<system-reminder>[\s\S]*?<\/system-reminder>/g, "");
      if (main) requests.push({ text: JSON.stringify(messages) });
      const slow = main && /SLOW (\d+)/.exec(textOf(messages.findLast((m) => m.role === "user" && !textOf(m.content).includes("<tool_result>"))?.content ?? ""));
      if (slow) await new Promise((resolve) => setTimeout(resolve, Number(slow[1])));
      const write = main && !prompt.includes("<tool_result>") && /WRITE (\S+) (\S+)/.exec(prompt), id = `msg_${++n}_${Date.now()}`;
      const block = write ? { type: "tool_use", id: `toolu_${n}_${Date.now()}`, name: "Write", input: { file_path: write[1], content: write[2] } } : { type: "text", text: reply(prompt) ?? `REPLY${n}` };
      const stop_reason = write ? "tool_use" : "end_turn", usage = { input_tokens: 50, output_tokens: 5 };
      const message = { id, type: "message", role: "assistant", model: body.model, stop_sequence: null, usage };
      if (!body.stream) return json(200, { ...message, content: [block], stop_reason });
      res.writeHead(200, { "content-type": "text/event-stream" });
      const send = (type, data) => res.write(`event: ${type}\ndata: ${JSON.stringify({ type, ...data })}\n\n`);
      send("message_start", { message: { ...message, content: [], stop_reason: null } });
      send("content_block_start", { index: 0, content_block: write ? { ...block, input: {} } : { type: "text", text: "" } });
      send("content_block_delta", { index: 0, delta: write ? { type: "input_json_delta", partial_json: JSON.stringify(block.input) } : { type: "text_delta", text: block.text } });
      send("content_block_stop", { index: 0 });
      send("message_delta", { delta: { stop_reason, stop_sequence: null }, usage: { output_tokens: 5 } });
      send("message_stop", {});
      res.end();
    });
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  return { url: `http://127.0.0.1:${server.address().port}`, requests, close: () => new Promise((resolve) => { server.closeAllConnections(); server.close(resolve); }) };
}
