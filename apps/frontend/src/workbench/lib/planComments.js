// The plan of a session and the comments the user makes on it in the plan panel.
export const FEEDBACK_MAX = 2000;
const QUOTE_MAX = 300;

/** The newest plan Claude presented: {id, text, status}, or null. */
export function latestPlan(session) {
  const transcript = session?.transcript ?? [];
  for (let index = transcript.length - 1; index >= 0; index--) {
    const item = transcript[index];
    if (item?.type !== 'permission' || item.kind !== 'plan') continue;
    const text = item.input?.plan;
    return typeof text == 'string' && text.trim() ? { id: item.id, text, status: item.status } : null;
  }
  return null;
}

export function quoteOf(selected) {
  const text = selected.replace(/\s+/g, ' ').trim();
  return text.length > QUOTE_MAX ? `${text.slice(0, QUOTE_MAX - 1)}…` : text;
}

export function feedbackText(heading, comments) {
  return [heading, ...comments.map(({ quote, text }) => `> ${quote}\n${text}`)].join('\n\n');
}
