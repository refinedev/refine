---
"@refinedev/core": patch
---

fix: `createLinkForSyncWithLocation` now uses the pagination it is called with instead of the `currentPage` from the current URL. Previously the URL value was spread last and overrode the requested page in the generated link.
