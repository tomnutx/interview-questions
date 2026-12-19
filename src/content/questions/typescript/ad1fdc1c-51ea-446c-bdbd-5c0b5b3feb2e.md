---
title: "How does generic inference work, and what are const type parameters, defaults and NoInfer?"
stack: typescript
difficulty: hard
tags: ["generics", "inference"]
created: "2026-12-19T09:05:09.790Z"
---

## Reference

TypeScript infers type arguments from **candidates** at call sites and picks a best common type (widening literals unless the parameter is constrained to a primitive). Constructs that steer inference: constraints, default type parameters, `const T` (literal preservation), and `NoInfer<T>` (block a position from contributing candidates).

```ts
function pick<T>(a: T, b: T): T { return a; }
pick("a", "b");                // T = string
pick(1, "b");                  // error: string not assignable to number (candidates 1 and "b" conflict)

function lit<T extends string>(x: T): T { return x; }
const l = lit("hi");           // T = "hi" (constraint to string keeps the literal)

// const type parameters (TS 5.0): infer as if `as const`
function tuple<const T extends readonly unknown[]>(xs: T): T { return xs; }
const t = tuple([1, "a"]);     // readonly [1, "a"] instead of (string | number)[]

// NoInfer (TS 5.4): `initial` must match what `options` established, not widen it
function createState<T extends string>(options: T[], initial: NoInfer<T>) {
  return { options, initial };
}
createState(["a", "b"], "a");  // OK
createState(["a", "b"], "z");  // error: "z" is not assignable to "a" | "b"

// Default type parameter
function make<T = string>(): T[] { return []; }
const strings = make();        // string[]
const numbers = make<number>();// number[]

// Explicit type args are all-or-nothing (no partial inference)
function two<A, B>(a: A, b: B) { return [a, b] as const; }
two<string, number>("a", 1);
```

Key points: inference sites are the *parameter positions*; **return-type inference** can also supply candidates from the contextual type (`const x: Set<string> = new Set()`). Without `NoInfer`, a second parameter would contribute `"z"` as a candidate and widen `T`. Inference limitations: no partial type-argument inference (workaround: currying or a class/builder), and inference through complex conditional types may give `unknown`.

> **Follow-up:** When do you reach for the "curried generic" trick? — To specify some type arguments explicitly while inferring others: `f<A>()<B>(...)` split into two calls.
