// The websites Claude opened in a conversation, one card each (WebPageCard.vue).
// Parameters that only say where a visitor came from; sites take them out of the address by themselves.
const TRACKING = /^(utm_\w+|mc_[ce]id|_ga|_gl|gclid|dclid|fbclid|msclkid|yclid|igshid|spm|spm_id_from|vd_source)$/i;

/** The same for two addresses of one page. What stands behind the "?" names the page on many sites, and so does "#/…". */
const plain = url => {
  try {
    const { origin, pathname, searchParams, hash } = new URL(url),
      query = new URLSearchParams([...searchParams].filter(([name]) => !TRACKING.test(name))).toString();
    return `${origin}${pathname}?${query}${/^#[!/]/.test(hash) ? hash : ''}`;
  } catch {
    return url;
  }
};

/** Opened again before the user wrote again, a page has one card: the last one. */
export function pageCards(view) {
  const pages = view?.openedPages;
  if (!pages?.length) return [];
  const turnOf = new Map(), starts = [];
  for (const item of view.transcript ?? []) {
    if (item.type === 'user') starts.push(item.ts);
    else if (item.type === 'tool') turnOf.set(item.id, starts.length);
  }
  const cards = new Map();
  for (const page of pages) {
    const turn = turnOf.get(page.toolUseId) ?? starts.filter((ts) => ts <= page.ts).length, key = `page:${turn}:${plain(page.url)}`;
    cards.delete(key);
    cards.set(key, { ...page, key });
  }
  return [...cards.values()];
}

/** The cards as entries of WorkbenchTranscript, each above the tool call that opened its page. */
export function pageCardEntries(view) {
  const cards = pageCards(view);
  if (!cards.length) return [];
  const startOf = new Map((view.transcript ?? []).filter((item) => item.type === 'tool').map((item) => [item.id, item.ts]));
  return cards.map((page) => ({
    key: page.key,
    createdAt: startOf.get(page.toolUseId) ?? page.ts,
    aboveToolId: page.toolUseId,
    inlineByTime: true,
    data: { kind: 'web_page', page }
  }));
}

/** The tab that shows the page. */
export function tabOfPage(tabs, url) {
  const page = plain(url);
  return tabs.find((tab) => plain(tab.url) === page) ?? null;
}

export function hostOf(url) {
  try {
    return new URL(url).host;
  } catch {
    return url;
  }
}
