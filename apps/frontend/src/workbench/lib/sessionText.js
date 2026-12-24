/** Plain text of a conversation for /copy and /export. */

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

export function transcriptMarkdown(title, transcript, labels) {
  const parts = [`# ${title}`];
  for (const item of transcript ?? []) {
    if (item.type === 'user') {
      const files = (item.attachments ?? []).map(file => `- ${file.name}`).join('\n');
      parts.push(`## ${labels.user}\n\n${item.text}${files ? `\n\n${files}` : ''}`);
    } else if (item.type === 'assistant' && !item.parentToolUseId && item.text?.trim()) parts.push(`## ${labels.assistant}\n\n${item.text.trim()}`);
    else if (item.type === 'tool' && !item.parentToolUseId) parts.push(`> ${item.name ?? item.toolName ?? ''}`.trimEnd());
  }
  return `${parts.join('\n\n')}\n`;
}

/** A file name that every system accepts. */
export const exportFileName = title => `${(title || 'session').replace(/[\\/:*?"<>|\u0000-\u001f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80) || 'session'}.md`;

export function saveText(fileName, text) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/markdown;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}
