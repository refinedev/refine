---
"@refinedev/rest": patch
---

fix(rest): fix token refresh in `refreshTokenAfterResponseHook`

The retried request now sends `Authorization: Bearer <token>`, which matches `authHeaderBeforeRequestHook`. Before this fix, the retry sent `token <token>`, and backends that expect `Bearer` rejected it with 401 even after a successful refresh.

The refresh request body is now sent as JSON with `Content-Type: application/json`. Before this fix, it was sent as `text/plain`, and JSON body parsers such as `express.json()` did not read the refresh token.

Requests that get a 401 at the same time now share one refresh request, so backends that rotate refresh tokens no longer reject the parallel refreshes.

Resolves #7732
