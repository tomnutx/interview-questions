---
title: "What are .d.ts files, @types packages and declare?"
stack: typescript
difficulty: medium
tags: ["declaration-files", "tooling"]
created: "2026-12-19T09:05:26.790Z"
---

## Reference

A `.d.ts` file contains **only type declarations** (no runtime code) that describe JavaScript. `declare` states "this exists at runtime, trust me". Libraries ship types via the `types`/`exports` fields in `package.json`, or via the community **DefinitelyTyped** packages `@types/<name>`.

```ts
// global.d.ts — ambient declarations
declare const __APP_VERSION__: string;                 // injected by the bundler
declare function legacyTrack(event: string): void;     // global provided by a <script>

declare module "*.svg" {                               // wildcard module for asset imports
  const url: string;
  export default url;
}
declare module "untyped-lib";                          // shorthand ambient module: everything is any

// my-lib.d.ts — describing a CommonJS module
declare module "cjs-lib" {
  function parse(s: string): number;
  export = parse;                                      // `module.exports = parse`
}
```

```jsonc
// package.json of a TS library
{
  "types": "./dist/index.d.ts",
  "exports": { ".": { "types": "./dist/index.d.ts", "import": "./dist/index.js" } }
}
```

How they are produced and found:

- `tsc --declaration` (or `declaration: true`) emits `.d.ts` from `.ts` sources; `emitDeclarationOnly` pairs with bundlers that transpile.
- Resolution order for `import "foo"`: local files, `node_modules/foo` (its `types` / `exports`), then `node_modules/@types/foo`.
- `skipLibCheck: true` skips type-checking **all** `.d.ts` files — speeds builds and hides conflicts in dependencies, but also hides errors in your own `.d.ts`.
- `typeRoots` / `types` control which global `@types/*` packages are included automatically — `types: []` (the default since TS 6) stops, e.g., `@types/node` globals leaking into browser code — list what you need, like `"types": ["node"]`.

> **Follow-up:** Triple-slash directives? — `/// <reference types="node" />` pulls in a type package; mostly superseded by imports and `tsconfig`, still used in `.d.ts` files.
