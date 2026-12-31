---
"@refinedev/hasura": patch
---

Fix `useOne` live subscriptions generated from `meta.fields` to respect the configured `idType`, instead of always using `uuid`.

Fixes #7724.
