// The consent a run of a packaged app needs (run.mjs --packaged --approved "…"). It names the day the owner agreed
// and the message in which coco passed that on:
//
//   --approved "owner=YYYY-MM-DD coco=msg_xxxxxxxxxxxx"
//
// Only coco sends that message, after the owner has agreed. Never make the text up or use another message's id. This
// checks the form, not that the message exists: it stops a run by mistake, it is no access control.
const FORM = /^owner=(\d{4}-\d{2}-\d{2}) coco=(msg_[0-9a-f]{12})$/;
/** For tests: looks like a message id, belongs to none, and is refused by every real run. */
export const FAKE_MESSAGE = "msg_000000000000";
const localDay = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** Why `text` is no consent, or null. `fake` is for unit tests only; run.mjs has no way to set it. */
export function approvalProblem(text, { today = localDay(new Date()), fake = null } = {}) {
  const need = `a packaged app runs only with --approved "owner=<date the owner agreed, YYYY-MM-DD> coco=<id of coco's message saying so>"`;
  const [, day, message] = FORM.exec(text ?? "") ?? [];
  if (!day) return need;
  const date = new Date(`${day}T00:00:00Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== day || day > today) return `${need}; ${day} is not a day the owner can have agreed on`;
  if (/^msg_(.)\1+$/.test(message) && message !== fake) return `${need}; ${message} is a placeholder`;
  return null;
}
