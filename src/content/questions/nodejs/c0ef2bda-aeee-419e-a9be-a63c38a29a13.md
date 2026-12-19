---
title: "What is ReDoS and how do you defend against it?"
stack: nodejs
difficulty: medium
tags: ["security", "regex", "dos"]
created: "2026-12-19T09:07:19.439Z"
---

## Reference

ReDoS (regular-expression denial of service) is a crafted input that makes a backtracking regex engine take exponential or polynomial time. Because JS runs on one thread, one such regex freezes the whole server. V8's regex engine backtracks, so patterns with nested or overlapping quantifiers are vulnerable.

```js
const re = /^(a+)+$/;           // nested quantifier: catastrophic on a near-match
for (const n of [20, 24, 28]) {
  const s = 'a'.repeat(n) + '!';  // fails at the very end, forcing massive backtracking
  const t = performance.now();
  re.test(s);
  console.log(n, Math.round(performance.now() - t), 'ms');
}
// observed: 20 -> 35 ms, 24 -> 59 ms, 28 -> 927 ms (steep growth; 40 chars would hang)
```

Dangerous shapes: `(a+)+`, `(a|aa)+`, `(.*)*`, `(\w+\s?)*$`, overlapping alternations followed by something that fails.

Defences:

- Limit input length before matching (headers, usernames, URLs): cheapest and most effective.
- Rewrite patterns to be unambiguous (`^a+$`), use possessive-like constructs via lookahead tricks, or avoid regex for simple parsing (`split`, `startsWith`, URL/`new URL`).
- Use a linear-time engine such as RE2 (`re2` npm package) for untrusted patterns or inputs.
- Lint with `eslint-plugin-regexp`, `safe-regex2`, or `recheck`.
- Run risky matching in a `worker_threads` worker with a timeout, so the main loop stays responsive.
- V8 has an experimental linear-time fallback engine behind a flag; treat it as an option to test, not a guarantee.
- Do not build regexes from user input without escaping it.

> **Follow-up:** How do you notice ReDoS in production? Event loop delay spikes and one core pinned at 100% on a single request (question 9).
