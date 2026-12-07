// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
async function closeEnginesForChannel(service2, accountIds, event) {
  if (accountIds === null) return service2.closeEngines({ accountId: null, authMode: event.mode });
  let closed = 0;
  for (let accountId of new Set(accountIds)) closed += await service2.closeEngines({ accountId, authMode: event.mode });
  return closed;
}

export { closeEnginesForChannel };
