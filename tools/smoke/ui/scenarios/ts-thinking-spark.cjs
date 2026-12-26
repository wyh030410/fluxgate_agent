// While an answer is being made: a moving pixel spark, a word that changes and the time; the words stop for an approval.
const path = require("node:path");
const { firstTurn, gw, loginFromWelcome, seen, send } = require("./lib.cjs");

module.exports = async (ui) => {
  const shot = (name) => ui.screenshot(path.join(`${process.env.FLUXGATE_STUDIO_USER_DATA}-run`, name));
  const R = '[data-testid="workbench-transcript-running"]';
  const state = () => ui.js(`(() => { const r = document.querySelector('${R}'); return r && { word: r.querySelector(".wb-spark__word")?.textContent, clock: r.querySelector(".wb-spark__clock")?.textContent ?? "", pixels: r.querySelectorAll(".wb-pixel-item rect").length }; })()`);
  await loginFromWelcome(ui, "A");
  await firstTurn(ui);
  await gw({ messages: "slow 13" });
  await send(ui, "think about it");
  await ui.waitFor(seen(R), { timeout: 15000 });
  const all = [];
  for (let i = 0; i < 20; i++) { const s = await state(); if (s) all.push(s); if (i === 9) { await shot("ts-spark.png"); await shot("ts-spark.png"); } await ui.sleep(450); }
  // Looked at from inside the page, at steps that do not fall in with the 150 ms and 900 ms of the animation.
  const pixels = await ui.js(`(async () => { const n = []; for (let i = 0; i < 14; i++) { n.push(document.querySelector('${R}')?.querySelectorAll(".wb-pixel-item rect").length ?? 0); await new Promise((r) => setTimeout(r, 110)); } return n; })()`);
  ui.check("the spark moves", all.every((s) => s.pixels) && new Set(pixels).size >= 3, pixels);
  ui.check("the word changes and is translated", new Set(all.map((s) => s.word)).size >= 2 && all.every((s) => s.word && !s.word.includes("workbenchChat")), all.map((s) => s.word));
  ui.check("the time is counted", /^\d+ 秒$/.test(all.at(-1)?.clock), all.map((s) => s.clock));
  await ui.waitFor(`!${seen(R)}`, { timeout: 30000 });
  ui.check("it is gone with the answer", !(await state()));

  const sessions = (await ui.api("/api/v1/workbench/sessions")).body?.data;
  const { cwd } = (Array.isArray(sessions) ? sessions : sessions?.sessions ?? sessions?.items)[0];
  await gw({ messages: `write ${path.join(cwd, "note.txt")}` });
  await send(ui, "write it");
  const waiting = await ui.waitFor(`document.querySelector('${R} .wb-spark__word')?.textContent === "等待审批"`, { timeout: 30000 }).catch(() => false);
  await shot("ts-waiting.png");
  ui.check("it says that an approval is awaited", !!waiting, await state());
};
