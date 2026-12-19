---
"@refinedev/graphql": patch
"@refinedev/nestjs-query": patch
---

Fix filters on the same field being overwritten in `getList`. Filters are now merged, so combined operators such as `gte` and `lte` on one field all reach the API, and repeated `and`/`or` conditions are appended instead of replaced.
