// The message box, sending: queue (order, take back, send now with its attachment), steer, "!" output for the model,
// earlier messages with the arrow keys, Retry with the attachment, long pastes, a file kind that cannot be sent.
const fs = require("node:fs");
const path = require("node:path");
const { errorCard, firstTurn, gw, gwRequests, loginFromWelcome, seen, send } = require("./lib.cjs");

const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKCAYAAACNMs+9AAAAFUlEQVR42mP8z8BQz0AEYBxVSF+FABJADveWkH6oAAAAAElFTkSuQmCC", "base64");

module.exports = async (ui) => {
  const id = (name) => `[data-testid="${name}"]`, INPUT = id("workbench-composer-input");
  const dir = `${process.env.FLUXGATE_STUDIO_USER_DATA}-run`;
  const shot = async (name) => { for (let i = 0; i < 2; i++) { await ui.screenshot(path.join(dir, name)); await ui.sleep(300); } };
  const value = () => ui.js(`document.querySelector('${INPUT}').value`);
  const clear = async () => { await ui.click(INPUT); await ui.press("a", { modifiers: ["control"] }); await ui.press("Backspace"); };
  const main = async () => { const r = await gwRequests(); return (r.requests ?? r).filter((e) => e.kind === "main"); };
  const wait = async (what, test, timeout = 45000) => {
    for (const end = Date.now() + timeout; Date.now() < end; await ui.sleep(300)) { const found = await test(); if (found) return found; }
    ui.check(what, false, (await main()).slice(-4)); return null;
  };
  const idle = () => ui.waitFor(`!document.querySelector('${id("workbench-composer-stop")}')`, { timeout: 60000 });
  const rows = () => ui.js(`[...document.querySelectorAll("[data-queue-row]")].map((e) => e.innerText.trim().split("\\n")[0])`);
  const image = path.join(dir, "dot.png"), binary = path.join(dir, "tool.exe"), odd = path.join(dir, "main.zig");
  fs.writeFileSync(image, PNG);
  fs.writeFileSync(binary, Buffer.from([0x4d, 0x5a, 0, 0, 1, 2, 3]));
  fs.writeFileSync(odd, "const std = @import(\"std\");\n");
  const attach = async (file, state = "ready") => {
    await ui.dropFiles(INPUT, [file]);
    await ui.waitFor(seen(id(`workbench-attachment-${state}`)), { timeout: 10000 });
  };

  await loginFromWelcome(ui, "A");
  await gw({ record: "1" });
  await firstTurn(ui);
  await idle();

  // "!": the command runs, and the model gets the command and its output.
  await send(ui, "!echo hello-123");
  const shell = await wait("the output of ! reaches the model", async () => (await main()).find((e) => e.userText?.includes("hello-123")));
  ui.check("the output of ! reaches the model", !!shell && /<bash-input>echo hello-123<\/bash-input>/.test(shell.userText) && /<bash-stdout>/.test(shell.userText), shell);
  await ui.waitFor(`document.querySelectorAll('${id("workbench-message-assistant")}').length >= 2`, { timeout: 30000 }).catch(() => {});
  await idle();
  ui.check("a reply follows the output", await ui.js(`document.querySelectorAll('${id("workbench-message-assistant")}').length`) >= 2);
  await shot("cm-shell.png");

  // Earlier messages.
  await clear();
  await ui.type("draft");
  await ui.press("Up");
  const recalled = [await value()];
  await ui.press("Down");
  recalled.push(await value());
  ui.check("Up shows the last message, Down brings the draft back", recalled[0] !== "draft" && recalled[0].length > 0 && recalled[1] === "draft", recalled);
  await clear();

  // Queue while a turn runs.
  await gw({ messages: "slow 14" });
  await send(ui, "long work");
  await ui.waitFor(seen(id("workbench-composer-stop")), { timeout: 20000 });
  await wait("the turn runs", async () => (await main()).some((e) => e.userText?.includes("long work")));
  await gw({ messages: "ok" });
  const queue = async (text) => { await ui.click(INPUT); await ui.type(text); await ui.press("Enter", { modifiers: ["control"] }); await ui.sleep(400); };
  await queue("queued one");
  await attach(image);
  await queue("queued picture");
  await ui.waitFor(`document.querySelectorAll("[data-queue-row]").length === 2`, { timeout: 8000 });
  ui.check("messages wait in the order they were written", (await rows()).join().startsWith("queued one,queued picture"), await rows());
  await ui.js(`document.querySelectorAll('${id("workbench-queue-grip")}')[1].focus()`);
  await ui.press("Up");
  await ui.waitFor(`document.querySelector("[data-queue-row]")?.innerText.includes("picture")`, { timeout: 5000 }).catch(() => {});
  ui.check("the arrow keys move a waiting message", /picture/.test((await rows())[0]), await rows());
  await clear();
  await ui.type("aside");
  await shot("cm-queue.png");
  ui.check("a running turn offers to send into it", await ui.js(seen(id("workbench-composer-steer"))));
  await clear();
  await ui.press("Up");
  await ui.waitFor(`document.querySelectorAll("[data-queue-row]").length === 1`, { timeout: 5000 }).catch(() => {});
  ui.check("Up in an empty box takes the last waiting message back", (await value()) === "queued one" && (await rows()).length === 1, [await value(), await rows()]);
  await clear();
  await ui.click(id("workbench-queue-send"));
  const pictured = await wait("Send now keeps the attachment", async () => (await main()).find((e) => e.userText?.includes("queued picture")));
  ui.check("Send now keeps the attachment", !!pictured?.blocks?.includes("image"), pictured);
  await ui.waitFor(`document.querySelectorAll("[data-queue-row]").length === 0`, { timeout: 8000 }).catch(() => {});
  ui.check("the queue is empty afterwards", (await rows()).length === 0, await rows());
  await idle();

  // Steer with the button.
  await gw({ messages: "slow 8" });
  await send(ui, "second work");
  await wait("the second turn runs", async () => (await main()).some((e) => e.userText?.includes("second work")));
  await gw({ messages: "ok" });
  await ui.type("steered text");
  await ui.click(id("workbench-composer-steer"));
  await ui.sleep(600);
  ui.check("steering sends at once instead of queueing", (await rows()).length === 0 && (await value()) === "", [await rows(), await value()]);
  const steered = await wait("the steered text reaches the model", async () => (await main()).find((e) => e.userText?.includes("steered text")));
  ui.check("the steered text reaches the model, without the message before it", !!steered && !steered.userText.includes("worksteered"), steered);
  await idle();

  // Stop: the queue waits for the user.
  await gw({ messages: "slow 30" });
  await send(ui, "third work");
  await wait("the third turn runs", async () => (await main()).some((e) => e.userText?.includes("third work")));
  await queue("held back");
  await gw({ messages: "ok" });
  await ui.click(id("workbench-composer-stop"));
  await idle();
  ui.check("after Stop the queue says that it waits", !!(await ui.waitFor(seen(id("workbench-queue-held")), { timeout: 15000 }).catch(() => false)));
  await shot("cm-held.png");
  await ui.click(id("workbench-queue-send"));
  await wait("the held message goes out when the user sends it", async () => (await main()).some((e) => e.userText?.includes("held back")));
  await ui.sleep(1000);
  await idle();

  // A turn that fails, then Retry.
  await gw({ messages: "stream-block-api_error" });
  await clear();
  await attach(image);
  await send(ui, "picture that fails");
  const card = await errorCard(ui, 120000);
  ui.check("the failed turn shows an error", !!card, card);
  await idle();
  await gw({ messages: "ok" });
  const before = (await main()).length;
  await shot("cm-error.png");
  await ui.js(`[...document.querySelectorAll('${id("workbench-error-recover")}')].at(-1).scrollIntoView({ block: "center" })`);
  await ui.sleep(400);
  await ui.click(id("workbench-error-recover"));
  const again = await wait("Retry sends the picture again", async () => (await main()).slice(before).find((e) => e.userText?.includes("picture that fails")));
  ui.check("Retry sends the picture again", !!again?.blocks?.includes("image"), again);
  await idle();

  // Pastes and file kinds.
  await clear();
  const long = "line of pasted text\\n".repeat(600);
  await ui.js(`(() => { const d = new DataTransfer(); d.setData("text/plain", "${long}"); document.querySelector('${INPUT}').dispatchEvent(new ClipboardEvent("paste", { clipboardData: d, bubbles: true, cancelable: true })); return true; })()`);
  await ui.waitFor(seen(id("workbench-paste-insert")), { timeout: 8000 });
  await shot("cm-paste.png");
  ui.check("a long paste becomes an attachment", (await value()) === "");
  await ui.click(id("workbench-paste-insert"));
  await ui.sleep(500);
  ui.check("its text can be put into the message", (await value()).length > 7000 && !(await ui.js(seen(id("workbench-paste-insert")))), (await value()).length);
  await clear();
  await attach(odd);
  ui.check("source code of any extension can be attached", await ui.js(seen(id("workbench-attachment-ready"))));
  await attach(binary, "error");
  await shot("cm-files.png");
  ui.check("a file that cannot be sent is refused when added", await ui.js(`document.querySelector('${id("workbench-attachment-error")}').innerText.includes("tool.exe")`));
};
