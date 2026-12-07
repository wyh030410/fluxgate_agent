// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
async function loadBuiltinDriver(load) {
  if (!load) return null;
  try {
    await load();
  } catch {
    return null;
  }
  return null;
}

export { loadBuiltinDriver };
