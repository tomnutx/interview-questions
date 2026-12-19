---
title: "How would you migrate a large JavaScript codebase to TypeScript incrementally?"
stack: typescript
difficulty: hard
tags: ["migration", "tooling", "architecture"]
created: "2026-12-19T09:05:35.790Z"
---

## Reference

Migrate **incrementally and continuously**, never as a big-bang rewrite: allow JS and TS to coexist, start with the lowest-strictness config, convert leaf modules first, ratchet strictness up, and enforce "no regression" in CI.

Step-by-step plan:

1. **Setup:** add `typescript`, `@types/*`, and a `tsconfig.json` with `allowJs: true`, `checkJs: false`, `noEmit: true`, `strict: false`; keep the existing build/bundler (swc/esbuild/Babel strip types). Add `tsc --noEmit` to CI.
2. **Quick wins without renaming:** enable `checkJs` on selected files with `// @ts-check` and JSDoc types (`/** @param {string} id */`) — useful for config and scripts.
3. **Convert bottom-up:** leaf modules (utils, constants, models, API clients) first, so dependents get types from the start. Rename `.js` -> `.ts` file by file; type the boundaries (function signatures, shared domain models, API DTOs).
4. **Ratchet strictness:** enable flags one at a time: `noImplicitAny` -> `strictNullChecks` -> the rest of `strict`; use per-folder configs/project references to make new and migrated code strict while legacy stays lenient.
5. **Prevent regressions:** forbid new `.js` files, track `any` and `@ts-expect-error` counts (e.g. `type-coverage`, `typescript-eslint` rules), codemods and a baseline of suppressed errors.
6. **Generate types where possible:** from OpenAPI/GraphQL/DB schemas (openapi-typescript, GraphQL Codegen, Prisma/Drizzle) and validate boundaries with zod instead of hand-writing DTOs.
7. **Avoid overengineering:** prefer simple structural types over clever type-level code; use `unknown` + narrowing instead of `any`; use `// @ts-expect-error` with a ticket reference for known gaps.

```jsonc
// tsconfig.json — phase 1
{
  "compilerOptions": {
    "allowJs": true, "checkJs": false, "noEmit": true,
    "strict": false, "noImplicitAny": false,
    "moduleResolution": "bundler", "module": "esnext", "target": "es2022",
    "skipLibCheck": true, "esModuleInterop": true
  },
  "include": ["src"]
}
```

Team-level: agree on conventions (`type` vs `interface`, no enums, naming), share a base `tsconfig` package in the monorepo, and measure progress (percentage typed files, `any` count) so the migration does not stall.

> **Follow-up:** How do you handle missing types for an old npm package? — Check `@types/<pkg>`, else add `declare module "pkg";` (everything `any`) in a `.d.ts`, then progressively write real declarations or upstream them to DefinitelyTyped.
