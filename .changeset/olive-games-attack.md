---
"@refinedev/core": patch
---

fix(core): stop `useExport` from requesting pages after an empty one

`useExport` paged until the number of collected rows equaled the provider's `total`. When records were deleted while an export was running, a page could come back empty with a total below the rows already collected, so the equality never held and the hook kept asking for the next page.

The loop now also ends when a page returns no records, and compares the collected rows against `total` with `>=`.
