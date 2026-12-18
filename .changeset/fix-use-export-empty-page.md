---
"@refinedev/core": patch
---

fix(core): stop `useExport` from requesting more pages when `getList` returns an empty page or `rawData.length >= total`
