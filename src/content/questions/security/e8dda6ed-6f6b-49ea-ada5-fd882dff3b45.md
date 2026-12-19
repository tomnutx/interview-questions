---
title: "Which cookie flags secure a session cookie?"
stack: security
difficulty: easy
tags: ["sessions", "cookies"]
created: "2026-12-19T11:06:51.526Z"
---

## Reference

Set `HttpOnly`, `Secure`, `SameSite` (Lax or Strict), a sensible `Path`, short lifetimes, and where possible the `__Host-` prefix.

| Attribute | Effect |
|---|---|
| `HttpOnly` | Not readable by JS (`document.cookie`): limits theft via XSS |
| `Secure` | Sent only over HTTPS |
| `SameSite=Lax/Strict` | Mitigates CSRF (Q19) |
| `__Host-` prefix | Browser enforces `Secure`, `Path=/`, **no `Domain`**: cookie can't be set/overwritten by sibling subdomains or over HTTP |
| `__Secure-` prefix | Enforces `Secure` only |
| `Max-Age` / `Expires` | Limits lifetime; use idle + absolute timeouts server-side too |
| `Partitioned` (CHIPS) | Per-top-level-site storage for embedded cases |

```ts
res.cookie("__Host-sid", sessionId, {
  httpOnly: true,
  secure: true,
  sameSite: "lax",
  path: "/",            // required by __Host-
  // no "domain" attribute
  maxAge: 1000 * 60 * 60 * 8,
});
```

```http
Set-Cookie: __Host-sid=...; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=28800
```

Session IDs must be long, random (CSPRNG, 128+ bits of entropy), opaque, and carry no data; the server stores the session state (Redis, DB).

> **Follow-up:** Does HttpOnly stop session hijack via XSS? It stops *stealing* the cookie, not *using* the session from within the page.
