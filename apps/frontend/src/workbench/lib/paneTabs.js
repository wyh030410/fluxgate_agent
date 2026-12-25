// A panel that holds several things (web pages) offers them as tabs, and what makes a new one; the row of tabs shows them
// beside the other panels.
import { shallowReactive } from "vue";

const offers = shallowReactive(new Map());

/** `offer`: { tabs: () => [{ id, label, title, icon }], active: () => id, open(id), close(id), create(),
    key(event): keys pressed on such a tab, blocked(): why nothing new can be made now, or null }. */
export function offerPaneTabs(sessionId, panel, offer) {
  const key = `${sessionId}:${panel}`;
  offers.set(key, offer);
  return () => {
    if (offers.get(key) === offer) offers.delete(key);
  };
}

export const paneOffer = (sessionId, panel) => offers.get(`${sessionId}:${panel}`) ?? null;
