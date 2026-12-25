const BUDGETS = [4000, 10000, 20000, 31999];

/** Models whose thinking the built-in Claude Code lets the user switch (capability from the backend). */
export const canSwitchThinking = model => model?.available !== false && model?.capabilities?.thinking?.builtin === true;

/** "default", "off" and, for a model with a budget, amounts of tokens; a value stored before stays in the list. */
export function thinkingChoices(model, selection) {
  const thinking = model?.capabilities?.thinking, stored = selection?.mode === 'budget' ? selection.budgetTokens : null;
  if (!canSwitchThinking(model)) return ['default'];
  const budgets = thinking.kind === 'fixed' ? [...new Set([...BUDGETS, ...(stored ? [stored] : [])])].filter(n => n >= thinking.minBudget && n <= thinking.maxBudget).sort((a, b) => a - b) : [];
  return ['default', 'off', ...budgets.map(String)];
}
