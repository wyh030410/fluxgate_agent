// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
let RealClock;

    RealClock = class {
      now() {
        return /* @__PURE__ */ new Date();
      }
      setTimeout(callback, delayMs) {
        let id = globalThis.setTimeout(callback, delayMs);
        return () => globalThis.clearTimeout(id);
      }
    };

export { RealClock };
