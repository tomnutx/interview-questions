---
title: "Implement a minimal Promise from scratch"
stack: javascript
difficulty: hard
tags: ["promises", "coding"]
created: "2026-12-19T09:08:56.341Z"
---

## Reference

A promise is a state machine (`pending`/`fulfilled`/`rejected`), a stored value, and a list of callbacks registered while pending. `then` returns a new promise, runs handlers **asynchronously** via `queueMicrotask`, and the resolution procedure must adopt thenables.

```js
class MyPromise {
  #state = "pending";
  #value;
  #handlers = [];

  constructor(executor) {
    const resolve = (v) => this.#settle("fulfilled", v);
    const reject = (r) => this.#settle("rejected", r);
    try { executor(resolve, reject); } catch (e) { reject(e); }
  }

  #settle(state, value) {
    if (this.#state !== "pending") return;       // settle once only
    if (state === "fulfilled" && value && typeof value.then === "function") {
      // adopt thenable state (guard against self-resolution)
      if (value === this) return this.#settle("rejected", new TypeError("Chaining cycle"));
      let called = false;
      try {
        value.then(
          (v) => { if (!called) { called = true; this.#settle("fulfilled", v); } },
          (r) => { if (!called) { called = true; this.#settle("rejected", r); } },
        );
      } catch (e) { if (!called) this.#settle("rejected", e); }
      return;
    }
    this.#state = state;
    this.#value = value;
    this.#handlers.forEach((h) => this.#run(h));
    this.#handlers = [];
  }

  #run({ onFulfilled, onRejected, resolve, reject }) {
    queueMicrotask(() => {                       // handlers are always async
      const cb = this.#state === "fulfilled" ? onFulfilled : onRejected;
      if (typeof cb !== "function") {            // pass-through when no handler
        return this.#state === "fulfilled" ? resolve(this.#value) : reject(this.#value);
      }
      try { resolve(cb(this.#value)); } catch (e) { reject(e); }
    });
  }

  then(onFulfilled, onRejected) {
    return new MyPromise((resolve, reject) => {
      const handler = { onFulfilled, onRejected, resolve, reject };
      if (this.#state === "pending") this.#handlers.push(handler);
      else this.#run(handler);
    });
  }

  catch(onRejected) { return this.then(undefined, onRejected); }
  finally(fn) {
    return this.then(
      (v) => MyPromise.resolve(fn()).then(() => v),
      (r) => MyPromise.resolve(fn()).then(() => { throw r; }),
    );
  }
  static resolve(v) { return v instanceof MyPromise ? v : new MyPromise((res) => res(v)); }
  static reject(r) { return new MyPromise((_, rej) => rej(r)); }
}

new MyPromise((res) => setTimeout(() => res(1), 10))
  .then((v) => v + 1)
  .then((v) => new MyPromise((res) => res(v * 10)))   // returned promise is flattened
  .then((v) => { console.log(v); throw new Error("x"); }) // 20
  .catch((e) => console.log("caught", e.message))          // caught x
  .finally(() => console.log("finally"));                  // finally
```

This is simplified (the Promises/A+ spec has more edge cases, e.g. `then` getters accessed once, and rejecting with a thenable does not unwrap it), but it demonstrates the essentials: state machine, deferred callbacks, async scheduling, chaining by returning a new promise, and flattening.
