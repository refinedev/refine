---
"@refinedev/rest": patch
---

fix: reject failed `deleteMany` requests instead of resolving with empty data. The response is now checked before mapping, and `transformError` can be used to shape the thrown error like the other methods.
