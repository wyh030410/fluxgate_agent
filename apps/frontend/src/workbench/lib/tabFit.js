// Which tabs a bar shows, and how wide. With too many the web pages get shorter names first, then the panels keep only
// their pixel icon, and then whole tabs are left out: they are in the list of all tabs, as every tab with a shorter name is.
export const PAGE_MIN = 96, BARE = 36, GAP = 2;

/**
 * `tabs`: [{ named: the width with its whole name, page: whether its name may get shorter }], `open`: the index of the open
 * one, `room`: pixels for all, `less`: what the button of the list takes away. `before`: the first tab shown until now, so
 * that a click on a tab in sight moves nothing. `keep`: false while the user turns the row, then the open one may leave.
 */
export function fitTabs(tabs, open, room, less, before = 0, keep = true) {
  const last = tabs.length - 1, own = Math.max(0, open),
    sum = (widths, from = 0, to = last) => widths.slice(from, to + 1).reduce((all, width) => all + width + GAP, -GAP),
    named = tabs.map(tab => tab.named);
  if (sum(named) <= room) return { list: false, first: 0, last, widths: named, bare: false };
  const space = room - (last ? less : 0),
    least = bare => tabs.map((tab, i) => i === own ? Math.min(tab.named, Math.max(space, BARE)) : tab.page ? Math.min(tab.named, PAGE_MIN) : bare ? BARE : tab.named);
  const result = (widths, bare, first, end) => {
    // What is left goes to the shortened names in sight.
    for (let left = space - sum(widths, first, end), grown = true; grown;) {
      grown = false;
      for (let i = first; i <= end; i++) if (left >= 1 && tabs[i].page && widths[i] < tabs[i].named) {
        widths[i]++;
        left--;
        grown = true;
      }
    }
    return { list: last > 0, first, last: end, widths, bare };
  };
  for (const bare of [false, true]) if (sum(least(bare)) <= space) return result(least(bare), bare, 0, last);
  const widths = least(true);
  let first = Math.max(0, Math.min(before, keep ? own : last)), end = keep ? own : first;
  while (first < end && sum(widths, first, end) > space) first++;
  while (end < last && sum(widths, first, end + 1) <= space) end++;
  while (first > 0 && sum(widths, first - 1, end) <= space) first--;
  return result(widths, true, first, end);
}
