// The websites Claude opened in a conversation, one card each (WebPageCard.vue).
const plain = (url, query = true) => {
  try {
    const { origin, pathname, search } = new URL(url);
    return origin + pathname + (query ? search : '');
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

/** The tab that shows the page; many sites change what stands behind the "?" of their address. */
export function tabOfPage(tabs, url) {
  return tabs.find((tab) => plain(tab.url) === plain(url)) ?? tabs.find((tab) => plain(tab.url, false) === plain(url, false)) ?? null;
}

export function hostOf(url) {
  try {
    return new URL(url).host;
  } catch {
    return url;
  }
}
