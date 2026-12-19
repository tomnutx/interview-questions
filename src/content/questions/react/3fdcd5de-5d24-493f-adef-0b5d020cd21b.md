---
title: "What are the most common React anti-patterns?"
stack: react
difficulty: easy
tags: ["anti-patterns", "best-practices"]
created: "2026-12-19T08:31:24.990Z"
---

## Reference

Most React bugs come from a handful of mistakes: mutating state, misusing effects, unstable keys, and duplicating derived data. Spotting them quickly is a strong signal in interviews.

| Anti-pattern | Why it hurts | Do instead |
|---|---|---|
| Mutating state (`arr.push`, `obj.x = 1`) | No re-render, subtle bugs | Create new copies |
| Index as `key` in dynamic lists | Wrong state reuse | Stable IDs (Q3) |
| Deriving state in an effect (`useEffect(() => setFull(a + b))`) | Extra render, out-of-sync UI | Compute during render |
| Copying props into state | Never updates | Use props directly, or `key` to reset |
| Effects for event logic | Hard to reason, double-fire | Do it in the event handler |
| Components defined inside components | Remount each render | Define at module level |
| Prop drilling five levels | Brittle | Composition or context |
| Giant "god" component / giant context | Wide re-renders | Split by responsibility |
| Missing/lying dependency arrays | Stale closures | Fix deps, `useEffectEvent` |
| Fetching in effect without cleanup | Race conditions | Abort or a data library (Q23) |
| `useMemo`/`memo` everywhere | Complexity, no gain | Measure first (Q14) |
| Reading/writing refs in render | Impure render | Use handlers/effects |

```tsx
// Anti-pattern: derived state via effect
const [items, setItems] = useState<Item[]>([]);
const [count, setCount] = useState(0);
useEffect(() => setCount(items.length), [items]);

// Fix: derive
const count2 = items.length;
```

React's own guidance is "You Might Not Need an Effect": effects are for syncing with external systems only.

> **Follow-up:** How do you reset a form when `userId` changes without an effect? Give the component `key={userId}`.
