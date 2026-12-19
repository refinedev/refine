---
"@refinedev/strapi-v4": patch
---

Filter values are URL-encoded before the query string is generated, so values containing `&` are no longer truncated.
