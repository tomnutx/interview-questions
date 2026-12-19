---
title: "What is insecure deserialization?"
stack: security
difficulty: hard
tags: ["injection", "serialization"]
created: "2026-12-19T11:06:32.526Z"
---

## Reference

Insecure deserialization occurs when an application reconstructs objects from untrusted data using a format that can instantiate arbitrary types or run code during parsing, letting attackers trigger code execution, logic abuse, or DoS. In Java (`ObjectInputStream`), PHP (`unserialize`), Python (`pickle`), and .NET it can lead to remote code execution through "gadget chains" in existing classes.

In Node/TypeScript, `JSON.parse` is data-only and safe from code execution, but the dangers are:

- Libraries that eval or revive types: `node-serialize` (known RCE), `js-yaml` with unsafe schemas in old versions, `eval`/`new Function` for "JSON-ish" input.
- Trusting the *shape* of parsed data (type confusion, prototype pollution, mass assignment).
- Deserializing untrusted data inside signed-looking cookies or cache entries that aren't actually authenticated.
- Parser DoS: deeply nested JSON, XML entity expansion (billion laughs), zip bombs.

```ts
// VULNERABLE: trusting client-supplied state
const prefs = JSON.parse(Buffer.from(req.cookies.prefs, "base64").toString());
if (prefs.isAdmin) { /* ... */ }

// FIXED: validate shape, and keep authorization data server-side (or authenticated)
const Prefs = z.object({ theme: z.enum(["light", "dark"]) }).strict();
const prefs = Prefs.parse(JSON.parse(raw));
```

| Defense | Detail |
|---|---|
| Use data-only formats | JSON, Protobuf with schema validation |
| Never deserialize untrusted native object formats | pickle, Java serialization, PHP serialize |
| Authenticate before parsing | HMAC/AEAD-sealed blobs (verify before deserialize) |
| Limit size and depth | Body size limits, parser limits |
| Keep dependencies patched | Gadget libraries are the usual vector |

> **Follow-up:** Why does signing help? An attacker cannot craft a malicious blob without the key, but the signing key must stay secret and the check must precede deserialization.
