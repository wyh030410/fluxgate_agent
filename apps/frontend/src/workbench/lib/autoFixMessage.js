// The request to repair a pull request that the app sends by itself (backend: workbench/pull-requests/auto-fix.ts).
const HEAD = /^\[Fluxgate automation\] Auto-fix request for pull request #(\d+) \((CI failure|review comment)\)\. Fluxgate wrote this message; the user did not type it\.\n/;

/** { kind: "ci" | "review", pr, names: failed checks or reviewers }, or null for any other text. */
export function autoFixRequest(text) {
  const head = HEAD.exec(text ?? '');
  if (!head) return null;
  const ci = head[2] === 'CI failure', names = [];
  for (const [, quoted] of text.matchAll(ci ? /^- name: (".*")$/gm : /^<untrusted-pr-review-comment author=("(?:[^"\\]|\\.)*") /gm)) {
    try {
      const name = JSON.parse(quoted);
      if (!names.includes(name)) names.push(name);
    } catch {}
  }
  return { kind: ci ? 'ci' : 'review', pr: Number(head[1]), names };
}
/** The one line that stands for it. */
export const autoFixLine = ({ kind, pr, names }, t) => t(`workbench.pr.autoFixLine.${kind}${names.length ? '' : 'Unnamed'}`, { pr, names: names.slice(0, 3).join(', ') + (names.length > 3 ? ' …' : '') });
