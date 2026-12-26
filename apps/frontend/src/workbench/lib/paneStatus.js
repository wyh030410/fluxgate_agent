// What a panel says about itself while it is minimised: each panel gives a function that reads one line, the card asks it.
const readers = new Map();

export function offerPaneStatus(sessionId, panel, read) {
  const key = `${sessionId}:${panel}`;
  readers.set(key, read);
  return () => {
    if (readers.get(key) === read) readers.delete(key);
  };
}

export const readPaneStatus = (sessionId, panel) => readers.get(`${sessionId}:${panel}`)?.() ?? null;
