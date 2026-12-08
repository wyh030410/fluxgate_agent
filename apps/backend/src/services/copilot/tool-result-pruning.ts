const TOOL_RESULT_HISTORY_LIMIT = 6_000;
const TOOL_RESULT_HISTORY_PREFIX = 1_500;
type ToolBlock = { type?: string; content?: unknown; [key: string]: unknown };
type ConversationMessage = { role?: string; content?: ToolBlock[]; [key: string]: unknown };

function pruneToolResults(messages: ConversationMessage[], preserveLatestUser = true): ConversationMessage[] {
  const latestUser = preserveLatestUser ? messages.reduce((latest, message, index) => message?.role === "user" ? index : latest, -1) : -1;
  return messages.map((message, index) => {
    if (index === latestUser || !Array.isArray(message?.content)) return message;
    let changed = false;
    const content = message.content.map((block) => {
      if (block?.type !== "tool_result" || typeof block.content !== "string" || block.content.length <= TOOL_RESULT_HISTORY_LIMIT) return block;
      changed = true;
      const trimmed = block.content.length - TOOL_RESULT_HISTORY_PREFIX;
      return { ...block, content: `${block.content.slice(0, TOOL_RESULT_HISTORY_PREFIX)}\n?[trimmed ${trimmed} chars; call the tool again if you need the full output]` };
    });
    return changed ? { ...message, content } : message;
  });
}

export { TOOL_RESULT_HISTORY_LIMIT, TOOL_RESULT_HISTORY_PREFIX, pruneToolResults };
