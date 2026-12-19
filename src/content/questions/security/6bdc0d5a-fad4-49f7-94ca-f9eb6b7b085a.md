---
title: "How would you design a secure authentication and session system for a new web app end to end?"
stack: security
difficulty: hard
tags: ["architecture", "auth", "design"]
created: "2026-12-19T11:07:11.526Z"
---

## Reference

Prefer buying or reusing proven components (an IdP such as Auth0/Cognito/Keycloak/Auth.js with passkey support) over building credentials handling yourself. If you do build it, combine the controls in this document into one coherent design.

Reference design for a first-party web app with an API:

| Concern | Decision |
|---|---|
| Primary credential | Passkeys (WebAuthn) with password + MFA fallback; argon2id (>= OWASP minimums) for passwords; breached-password check |
| Session | Server-side opaque session ID in `__Host-` cookie (`HttpOnly; Secure; SameSite=Lax`), idle + absolute timeouts, rotate on login/privilege change |
| SPA/API | Same-site cookie session or BFF; no tokens in localStorage; if using JWTs, short access tokens + rotating refresh with reuse detection |
| CSRF | SameSite + Origin/Fetch-Metadata check + token for sensitive routes; strict content types |
| XSS | Framework auto-escaping, sanitize rich text, strict nonce CSP, Trusted Types where possible |
| Authorization | Deny-by-default central policy, object-level checks, RLS backstop, tenant from identity |
| Abuse | Per-IP/per-account throttling, generic errors, bot challenges, alerting |
| Recovery | Email link with single-use, hashed, short-lived token; recovery codes; cooling-off and notifications; don't let recovery bypass MFA silently |
| Transport | TLS 1.2+/1.3, HSTS preload |
| Secrets/keys | KMS, rotation, OIDC from CI |
| Observability | Auth audit log, anomaly alerts, user-visible session list with revoke |
| Process | Threat model (STRIDE) at design, security tests (authz matrix), dependency and secret scanning in CI |

```ts
// Password reset token: random, single-use, stored hashed, short TTL
import { randomBytes, createHash } from "node:crypto";
const token = randomBytes(32).toString("base64url");
await db.resetToken.create({
  data: { userId, hash: createHash("sha256").update(token).digest("hex"), expiresAt: new Date(Date.now() + 15 * 60_000) },
});
// email: https://app.example.com/reset#token=...   (fragment keeps it out of server logs and Referer)
// On use: look up by hash, check expiry, mark used, revoke all sessions, notify user
```

Trade-offs to discuss: server sessions (simple, revocable, needs shared store) versus stateless tokens (scale across services, hard revocation); build vs buy; UX friction of MFA versus risk; recovery strength versus phishing-resistance.

> **Follow-up:** What would you test? Authorization matrix tests per role/tenant, session fixation and logout invalidation, rate-limit behavior, token expiry/rotation, and CSRF/CORS behavior from a foreign origin.
