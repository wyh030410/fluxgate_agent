/** Plain text of a conversation for /copy. */

/** The replies of the assistant, newest first; the blocks of one message are joined. */
export function assistantReplies(transcript) {
  const replies = [];
  let open = null;
  for (const item of transcript ?? []) {
    if (item.type === 'assistant' && !item.parentToolUseId && item.text?.trim()) {
      if (open?.messageId === item.messageId) open.text += `\n\n${item.text.trim()}`;
      else {
        open = { messageId: item.messageId, text: item.text.trim() };
        replies.unshift(open);
      }
    }
  }
  return replies.map(reply => reply.text);
}
