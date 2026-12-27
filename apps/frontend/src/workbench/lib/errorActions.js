import { fn_w2e, fn_zN2 } from "@/shared/lib/engineContracts.js";

/** The buttons of an error card, the main one first. */
export function errorActions({ code, retryable }) {
  if (!fn_zN2(code)) return [];
  if (code === 'NETWORK_ERROR') return ['retry', 'network_settings'];
  if (code === 'INSUFFICIENT_BALANCE') return ['recharge', 'retry'];
  const action = fn_w2e(code).action;
  if (action === 'recharge') return ['recharge', 'open_billing'];
  return action === 'none' || action === 'retry' && !retryable ? [] : [action];
}

/** The message an error belongs to; null when there is none, or when a later message has gone out. */
export function failedMessage(transcript, errorId) {
  const items = transcript ?? [],
    at = items.findIndex(item => item.type === 'error' && item.id === errorId);
  if (at < 0 || items.slice(at + 1).some(item => item.type === 'user')) return null;
  const message = items.slice(0, at).findLast(item => item.type === 'user');
  return message && (message.text || message.attachments?.length) ? message : null;
}
