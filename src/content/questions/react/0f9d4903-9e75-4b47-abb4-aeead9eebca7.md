---
title: "What is useRef and when do you use it?"
stack: react
difficulty: easy
tags: ["hooks", "refs"]
created: "2026-12-19T08:30:54.990Z"
---

## Reference

`useRef` returns a mutable object `{ current }` that persists across renders and **does not trigger a re-render when changed**. Use it for DOM element access and for mutable values that are not part of the rendered output (timer IDs, previous values, flags).

```tsx
function SearchBox() {
  const inputRef = useRef<HTMLInputElement>(null);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => inputRef.current?.focus(), []);

  function onChange() {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => console.log("search"), 300);
  }
  return <input ref={inputRef} onChange={onChange} />;
}
```

| | `useState` | `useRef` |
|---|---|---|
| Change triggers render | Yes | No |
| Readable during render | Yes | Avoid (not reactive) |
| Use for | UI-affecting data | DOM nodes, timers, latest-value boxes |

Do not read or write `ref.current` during render (except lazy init); do it in handlers and effects. Callback refs (`ref={(node) => ...}`) run when the node attaches/detaches; in React 19 they can return a cleanup function.

> **Follow-up:** Why does `ref.current` change not update the UI? React does not track it; there is no setter and no render scheduled.


