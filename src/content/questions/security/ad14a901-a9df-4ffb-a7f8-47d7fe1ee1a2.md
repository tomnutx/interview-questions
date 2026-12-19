---
title: "How do you manage secrets, and what do you do when one leaks?"
stack: security
difficulty: easy
tags: ["secrets", "devops"]
created: "2026-12-19T11:07:04.526Z"
---

## Reference

Never commit secrets (API keys, DB passwords, private keys, tokens) to source control or bake them into images or client bundles. Inject them at runtime from a secrets manager or the platform's secret store, scope them narrowly, rotate them, and scan for leaks. If one leaks, **revoke and rotate immediately**; deleting the commit is not enough because the history, forks, caches, and scrapers already have it.

```ts
// VULNERABLE
const stripe = new Stripe("sk_live_51H...");          // in the repo forever

// FIXED: read from environment, fail fast if missing
const key = process.env.STRIPE_SECRET_KEY;
if (!key) throw new Error("STRIPE_SECRET_KEY missing");
const stripe = new Stripe(key);
```

```tsx
// Frontend trap: anything prefixed NEXT_PUBLIC_ / VITE_ is shipped to every browser
// NEXT_PUBLIC_API_SECRET=...   <- not a secret anymore
```

| Practice | Why |
|---|---|
| Secrets manager (AWS Secrets Manager, Vault, Doppler, GCP Secret Manager) | Central, audited, rotatable |
| Short-lived credentials (OIDC from CI to cloud, IAM roles, workload identity) | No long-lived keys to leak |
| Pre-commit and CI secret scanning (gitleaks, trufflehog; GitHub secret scanning + push protection) | Catch before/after merge |
| `.env` in `.gitignore`; `.env.example` with placeholders | Avoid accidents |
| Separate secrets per environment and per service | Limit blast radius |
| Don't log secrets; redact | Logs are widely readable |

Leak response runbook: (1) revoke/rotate the credential at the provider, (2) review audit logs for use during the exposure window, (3) remove from code and rewrite history only as hygiene after rotation, (4) find the root cause (missing scanning, wrong env var prefix), (5) add a guard.

> **Follow-up:** Are environment variables a safe place? Better than code, but they appear in process listings, crash dumps, and child processes; for high sensitivity use a secrets manager with runtime fetch and short-lived tokens.
