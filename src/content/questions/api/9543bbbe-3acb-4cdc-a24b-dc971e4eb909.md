---
title: "How do you design rate limiting, and what headers should you return?"
stack: api
difficulty: hard
tags: ["rate-limiting", "reliability", "http"]
created: "2026-12-19T09:19:59.923Z"
---

## Reference

Rate limiting protects availability and fairness. Pick an algorithm, key it by client identity (API key/user/IP/tenant, plus per-endpoint cost), enforce it at the gateway or in shared state (Redis), return **`429 Too Many Requests`** with `Retry-After`, and tell clients their remaining budget.

| Algorithm | Behaviour | Trade-off |
|---|---|---|
| Fixed window | N per calendar window | Simple; allows 2x burst at window edges |
| Sliding window log | Timestamps of every request | Exact; memory heavy |
| Sliding window counter | Weighted blend of two windows | Good accuracy, cheap |
| Token bucket | Tokens refill at rate r, capacity b | Allows bursts; most popular (Stripe, AWS) |
| Leaky bucket | Constant outflow rate | Smooths traffic; queueing |
| Concurrency limit | Max in-flight requests | Protects expensive endpoints |

```http
HTTP/1.1 429 Too Many Requests
Retry-After: 30
RateLimit-Policy: "default";q=100;w=60
RateLimit: "default";r=0;t=30
Content-Type: application/problem+json

{"type":"https://api.example.com/problems/rate-limit","title":"Rate limit exceeded","status":429}
```

Headers: `Retry-After` is standard (RFC 9110). The **`RateLimit` / `RateLimit-Policy`** fields are an IETF draft (`draft-ietf-httpapi-ratelimit-headers`, still evolving, earlier drafts used `RateLimit-Limit/Remaining/Reset`), while the de-facto `X-RateLimit-Limit/Remaining/Reset` (GitHub, many others) is widespread. Pick one, document it, and keep it consistent.

```ts
// Atomic token bucket in Redis (Lua) - avoids read-modify-write races
const script = `
local k=KEYS[1]; local rate=tonumber(ARGV[1]); local cap=tonumber(ARGV[2]); local now=tonumber(ARGV[3])
local d=redis.call('HMGET',k,'tokens','ts'); local tokens=tonumber(d[1]) or cap; local ts=tonumber(d[2]) or now
tokens=math.min(cap, tokens+(now-ts)*rate)
local ok=0; if tokens>=1 then tokens=tokens-1; ok=1 end
redis.call('HSET',k,'tokens',tokens,'ts',now); redis.call('PEXPIRE',k,math.ceil(cap/rate)*2)
return {ok, math.floor(tokens)}`;
// rate = tokens per ms; call with redis.eval(script, 1, `rl:${clientId}`, rate, cap, Date.now())
```

Senior-level considerations: limit per **tenant and per user** and per expensive operation (cost-based, e.g. GraphQL complexity), use `429` for client limits and `503` for overload (load shedding), apply limits **before** auth-expensive work (but also after auth for per-user), fail open vs closed when Redis is down, protect login/OTP endpoints with stricter limits, and make clients back off with jitter.
