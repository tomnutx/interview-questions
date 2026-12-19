---
title: "What is dependency confusion and how do you defend against it and similar package attacks?"
stack: security
difficulty: hard
tags: ["supply-chain", "npm", "registry"]
created: "2026-12-19T11:07:08.526Z"
---

## Reference

Dependency confusion: your project uses an internal package name (`@acme-internal/utils` or an unscoped `acme-utils`); an attacker publishes a **public** package with the same name and a higher version, and a misconfigured resolver prefers the public registry, installing attacker code (often with a `postinstall` hook). 

Defenses:

```ini
# .npmrc: scope your private packages to the private registry
@acme:registry=https://npm.internal.acme.com/
# Everything else comes from the default registry; never mix unscoped internal names
```

| Defense | Detail |
|---|---|
| Use **scopes** for internal packages and map the scope to your registry | Public registry can't serve your scope unless you own it |
| Claim your org/scope on the public registry | Block squatting |
| Registry proxy (Artifactory/Verdaccio/Nexus) with explicit routing rules | Internal names never fall through to public |
| Lockfiles with integrity hashes + `npm ci` | Resolved URL and hash pinned |
| `--ignore-scripts` in CI, ephemeral build agents without prod secrets | Limits impact if something slips through |
| Egress controls on build hosts | Exfiltration blocked |
| Short-lived, scoped publish tokens; **trusted publishing** via OIDC (no long-lived npm token) | Reduces account/token takeover |
| Review lockfile diffs in PRs | New transitive packages, changed registry hosts |

Related attacks and mitigations: **typosquatting** (careful review, allowlist tooling like Socket/lockfile-lint), **maintainer takeover** (provenance, pin + delay updates), **malicious updates to popular packages** (cool-down period, SHA pinning, SBOM monitoring, fast revocation process).

> **Follow-up:** Why do lockfiles not fully solve it? They pin versions, but the *first* resolution or an update through a misconfigured registry can still pull the wrong package; lockfile-lint can enforce allowed hosts.
