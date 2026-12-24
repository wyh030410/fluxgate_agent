// Words and shapes for what the engine reports next to the reply: model names in notices, the retry line, and
// the conversation of one subagent.
import { fn_nh } from "@/shared/lib/settingsText.js";

/** Injected by the session: { byToolUseId, open(toolUseId) } of its subagents. */
export const SUBAGENTS = Symbol('workbench-subagents');

/** Injected by the session: { canMove(tool item), move(tool item) } for a running command or subagent. */
export const RUN_IN_BACKGROUND = Symbol('workbench-run-in-background');

/** claude-opus-5-6 -> Opus 5.6; anything else as the model menu writes it. */
export function modelName(id) {
  const match = /^claude-([a-z]+)-(\d+)-(\d{1,2})(?:-\d{8})?(?:\[\w+\])?$/.exec(id);
  return match ? `${match[1][0].toUpperCase()}${match[1].slice(1)} ${match[2]}.${match[3]}` : fn_nh(id, []);
}

const MODEL_PARAMS = new Set(['from', 'to']);
export const noticeParams = params => Object.fromEntries(Object.entries(params ?? {}).map(([key, value]) => [key, MODEL_PARAMS.has(key) ? modelName(value) : value]));

export function retryCause(retry) {
  if (retry.httpStatus === 429 || retry.code === 'RATE_LIMITED') return 'limited';
  if (retry.httpStatus === 529) return 'overloaded';
  if (retry.noResponse) return 'noResponse';
  if (retry.httpStatus === null) return 'connection';
  return retry.httpStatus >= 500 ? 'server' : 'other';
}

/** What a running subagent is doing, in one line; empty when nothing was reported yet. */
export function agentActivity(agent, t) {
  if (!agent || agent.status !== 'running') return '';
  const tool = agent.lastToolName ? t('workbenchMsg.agent.using', {
    tool: agent.lastToolName
  }) : '';
  return agent.summary && agent.summary !== agent.description ? agent.summary : tool;
}

/** Everything one subagent wrote and did, as a conversation of its own. */
export function subagentItems(transcript, toolUseId) {
  const inside = new Set([toolUseId]),
    items = [];
  for (const item of transcript) {
    if (item.type === 'permission' || !item.parentToolUseId || !inside.has(item.parentToolUseId)) continue;
    if (item.type === 'tool') inside.add(item.id);
    items.push(item.parentToolUseId === toolUseId ? {
      ...item,
      parentToolUseId: null
    } : item);
  }
  const call = transcript.find(item => item.type === 'tool' && item.id === toolUseId),
    prompt = call?.input?.prompt;
  return typeof prompt == 'string' && prompt.trim() ? [{
    type: 'user',
    id: `prompt:${toolUseId}`,
    text: prompt,
    attachments: [],
    mentions: [],
    delivery: 'turn',
    priority: null,
    delivered: true,
    ts: call.ts
  }, ...items] : items;
}

/** A finished turn is worth a line from this length on. */
export const TURN_LINE_MS = 3000;
