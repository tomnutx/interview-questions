---
title: "Overloads vs generics vs union parameters: how do you choose?"
stack: typescript
difficulty: medium
tags: ["functions", "overloads"]
created: "2026-12-19T09:05:10.790Z"
---

## Reference

Use a **union parameter** when the function does the same thing for each type and returns the same type; a **generic** when output type depends on input type uniformly; **overloads** when different input shapes map to *unrelated* return types. Overloads are order-sensitive and the implementation signature is not visible to callers.

```ts
// Overloads: output depends on input shape in a non-uniform way
function parse(x: string): number;
function parse(x: string[]): number[];
function parse(x: string | string[]): number | number[] {
  return typeof x === "string" ? Number(x) : x.map(Number);
}
parse("1");            // number
parse(["1"]);          // number[]
const u: string | string[] = Math.random() > 0.5 ? "1" : ["1"];
parse(u);              // error: no overload accepts the union

// Generic with conditional type: also works with unions, but more complex
function parse2<T extends string | string[]>(x: T): T extends string ? number : number[] {
  return (typeof x === "string" ? Number(x) : (x as string[]).map(Number)) as never;
}

// Simple case: a union is enough
function len(x: string | unknown[]) { return x.length; }
```

Guidelines: put **more specific overloads first**; do not write overloads that differ only by trailing optional params (use optional params); the implementation signature must be compatible with all overloads but is hidden; for callbacks with `this` or different arities, use `this` parameters. Overloads can also be declared in interfaces and as intersections of function types.

> **Follow-up:** Why did `parse(u)` fail? — Overload resolution tests each signature against the argument as a whole; a union is not assignable to either `string` or `string[]` — add a third overload that accepts the union.
