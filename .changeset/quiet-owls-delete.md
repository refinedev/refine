---
"@refinedev/simple-rest": patch
---

fix(simple-rest): send correct body and headers in `deleteOne` when `meta.method` is `post`, `put` or `patch`

Previously, `deleteOne` always passed `{ data: variables, headers }` as the second argument to axios. That is the request config for `delete`, but for `post`, `put` and `patch` axios treats the second argument as the request body. As a result, `meta.headers` were dropped and the body was sent wrapped as `{ data, headers }`.

Now `deleteOne` sends `variables` as the body and applies `meta.headers` for body-carrying method overrides, matching how `create`, `update` and `custom` already behave. The default `DELETE` request is unchanged.

Resolves #7613
