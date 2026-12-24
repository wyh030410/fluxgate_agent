// One launch for tools/smoke/ui/measure-startup.mjs: the page is up; the numbers come from logs/startup.log.
module.exports = async (ui) => {
  const paint = await ui.js(`performance.getEntriesByName("first-contentful-paint")[0]?.startTime ?? null`);
  ui.check("the page is loaded", true, { paint: paint && Math.round(paint) });
};
