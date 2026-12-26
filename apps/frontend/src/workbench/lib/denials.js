import { guardReason } from "@/workbench/lib/guardReasons.js";

/** Why an action was refused without a card, in the user's language; the check's own words follow when it gave any. */
export function deniedReason(denial, t) {
  if (denial.reasonCode === 'auto_mode_user_allowed') return t('workbenchApproval.denied.userAllowed');
  if (denial.reasonCode === 'auto_mode_user_denied') return t('workbenchApproval.denied.userDenied');
  if (denial.reasonType === 'rule') return t('workbenchApproval.denied.rule');
  if (denial.reasonCode === 'auto_mode_no_check_in_session') return t('workbenchApproval.denied.noCheck');
  if (denial.reason === 'Classifier unavailable') return t('workbenchApproval.denied.unavailable');
  if (denial.reason?.startsWith('Auto mode could not evaluate')) return t('workbenchApproval.denied.unclear');
  if (denial.reasonType === 'classifier') return denial.reason && denial.reason !== 'Blocked by classifier' ? `${t('workbenchApproval.denied.blocked')} ${t('workbenchApproval.denied.reason', { reason: denial.reason })}` : t('workbenchApproval.denied.blocked');
  if (isOutsideWrite(denial)) return t('workbenchApproval.denied.outside');
  return guardReason(denial.reason, t) ?? (denial.reason || denial.message);
}

/** The engine refused to write a file outside the session's folders. */
export function isOutsideWrite(denial) {
  return !!denial?.reason?.includes('blockWritesOutsideWorkingDirectories');
}

/** What a refused call was about to do, on one line. */
export function deniedCall(item) {
  const input = item.input && typeof item.input === 'object' ? item.input : {};
  const text = [input.command, input.file_path, input.notebook_path, input.url, input.path].find(value => typeof value === 'string' && value.trim()) ?? (Object.keys(input).length ? JSON.stringify(input) : '');
  return text.trim().replace(/\s+/g, ' ');
}

/**
 * Tool calls auto mode's check refused since the user's last message, without those the user decided about. The message
 * that comes with a call allowed once is no new start: the others can still be allowed.
 */
export function turnDenials(transcript) {
  const allowed = new Set(transcript.map(item => item.denial?.allowedBy).filter(Boolean));
  const from = transcript.findLastIndex(item => item.type === 'user' && !allowed.has(item.id));
  return transcript.slice(from + 1).filter(item => item.type === 'tool' && item.denial?.reasonType === 'classifier' && !['auto_mode_user_allowed', 'auto_mode_user_denied'].includes(item.denial.reasonCode));
}

/** File writes outside the session's folders refused since the user's last message. */
export function outsideWrites(transcript) {
  const from = transcript.findLastIndex(item => item.type === 'user');
  return transcript.slice(from + 1).filter(item => item.type === 'tool' && isOutsideWrite(item.denial));
}
