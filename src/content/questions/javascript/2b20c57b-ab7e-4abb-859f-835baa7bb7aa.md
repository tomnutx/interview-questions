---
title: "What does this this puzzle print?"
stack: javascript
difficulty: medium
tags: ["this", "output"]
created: "2026-12-19T09:08:43.341Z"
---

## Reference

Each line demonstrates one rule: a detached method loses `this`; an arrow captures `this` from where it was defined; a regular function inside a method gets the default binding.

```js
"use strict";
const obj = {
  name: "obj",
  regular() { return this?.name; },
  arrow: () => typeof this,             // `this` of the module scope
  nested() {
    function inner() { return this; }   // plain call: default binding
    const arrowInner = () => this.name; // lexical: obj
    return [inner(), arrowInner()];
  },
};

console.log(obj.regular());       // "obj"
const detached = obj.regular;
console.log(detached());          // undefined  (this is undefined; ?. avoids throwing)
console.log((0, obj.regular)());  // undefined  (comma operator returns the bare function)
console.log(obj.nested());        // [ undefined, 'obj' ]
console.log(obj.arrow());         // "object" in a CommonJS module (this === module.exports); "undefined" in an ES module
```

Without `?.`, `detached()` would throw `TypeError: Cannot read properties of undefined (reading 'name')`. In sloppy mode it would instead read `globalThis.name`.

`(obj.regular)()` (just parentheses) still works because the parenthesised reference keeps its `obj.` base; `(0, obj.regular)()` does not, because the comma operator yields the plain function value.
