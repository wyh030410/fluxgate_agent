// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
let AsyncChannel;

    AsyncChannel = class {
      items = [];
      waiters = [];
      closed = !1;
      get isClosed() {
        return this.closed;
      }
      push(item) {
        if (this.closed) return !1;
        let waiter = this.waiters.shift();
        return waiter ? waiter({ value: item, done: !1 }) : this.items.push(item), !0;
      }
      close() {
        if (!this.closed)
          for (this.closed = !0; this.waiters.length; ) this.waiters.shift()({ value: void 0, done: !0 });
      }
      [Symbol.asyncIterator]() {
        return {
          next: () => this.items.length ? Promise.resolve({ value: this.items.shift(), done: !1 }) : this.closed ? Promise.resolve({ value: void 0, done: !0 }) : new Promise((resolve10) => this.waiters.push(resolve10)),
          return: () => (this.close(), Promise.resolve({ value: void 0, done: !0 }))
        };
      }
    };

export { AsyncChannel };
