---
title: "How do you build a minimal HTTP server with only Node core?"
stack: nodejs
difficulty: easy
tags: ["http", "core"]
created: "2026-12-19T09:07:25.439Z"
---

## Reference

Use `node:http`: `http.createServer((req, res) => ...)` and `.listen(port)`. Route manually on `req.method` and the URL; read the body by iterating the request stream; always set status and headers and end the response.

```js
const http = require('node:http');

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  if (req.method === 'GET' && url.pathname === '/health') {
    res.writeHead(200, { 'content-type': 'application/json' });
    return res.end(JSON.stringify({ ok: true }));
  }

  if (req.method === 'POST' && url.pathname === '/echo') {
    const chunks = [];
    for await (const c of req) chunks.push(c);           // req is a Readable stream
    res.writeHead(200, { 'content-type': 'application/json' });
    return res.end(Buffer.concat(chunks));
  }

  res.writeHead(404).end();
});

server.listen(3000, () => console.log('listening on 3000'));
```

Verified: `GET /health` returned `{ ok: true }`, `POST /echo` with `{"a":1}` returned the same body, an unknown path returned `404`.

What a framework adds on top, and what you must handle yourself:

- Body size limit (otherwise a client can stream gigabytes), JSON parse errors (`try/catch` around `JSON.parse`), content negotiation.
- Timeouts: `server.requestTimeout`, `headersTimeout`, `keepAliveTimeout`.
- Error handling: wrap the handler so a thrown error becomes a 500 and does not leave the response hanging.
- Graceful shutdown (question 33), CORS, auth, routing params.

```js
// Stream a file as the response (constant memory)
const { pipeline } = require('node:stream/promises');
await pipeline(require('node:fs').createReadStream('big.iso'), res);
```

> **Follow-up:** Are `req` and `res` streams? Yes: `req` is a Readable (`IncomingMessage`), `res` is a Writable (`ServerResponse`), so backpressure applies when piping.
