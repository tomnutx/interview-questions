---
title: "What are guards and ExecutionContext, and how do you write one?"
stack: nestjs
difficulty: medium
tags: ["guards", "execution-context"]
created: "2026-12-19T06:09:25.674Z"
---

## Reference

A guard implements `CanActivate` and returns a boolean (or promise/observable) deciding whether the request proceeds. Returning `false` yields `403 Forbidden`; throw `UnauthorizedException` to produce `401`. Guards have access to `ExecutionContext`, which tells them exactly which class and handler are about to run.

```ts
@Injectable()
export class ApiKeyGuard implements CanActivate {
  constructor(private readonly config: ConfigService) {}

  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest<Request>();
    const key = req.header('x-api-key');
    if (key !== this.config.getOrThrow('API_KEY')) {
      throw new UnauthorizedException('Invalid API key');
    }
    return true;
  }
}
```

`ExecutionContext` extends `ArgumentsHost`, which abstracts the transport so the same guard/filter/interceptor can serve different protocols:

| Method | Use |
|---|---|
| `getType()` | `'http'`, `'rpc'`, `'ws'` (or `'graphql'`) |
| `switchToHttp()` / `switchToRpc()` / `switchToWs()` | Typed access to request/response, payload/context, client/data |
| `getClass()` | The controller class (for class-level metadata) |
| `getHandler()` | The method about to run (for method-level metadata) |
| `getArgs()` | Raw argument array |

```ts
// Transport-agnostic helper
function getRequest(ctx: ExecutionContext) {
  switch (ctx.getType<string>()) {
    case 'http': return ctx.switchToHttp().getRequest();
    case 'graphql': return GqlExecutionContext.create(ctx).getContext().req;
    case 'ws': return ctx.switchToWs().getClient().handshake;
    default: return undefined;
  }
}
```

Bind guards with `@UseGuards(...)` (class or route) or globally via `{ provide: APP_GUARD, useClass: JwtAuthGuard }`. Order of multiple guards: global, controller, route, and left to right in the list; first to deny stops the chain.

> **Follow-up:** "`ExecutionContext` vs `ArgumentsHost`?" `ArgumentsHost` only gives the arguments (used by exception filters); `ExecutionContext` adds `getClass()` and `getHandler()` (used by guards and interceptors).

---
