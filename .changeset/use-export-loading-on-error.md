---
"@refinedev/core": patch
---

fix(core): reset useExport loading state when export fails

Reset `isLoading` back to `false` in a `try`/`finally` block around CSV generation and browser download in `useExport`, so errors thrown by `mapData`, `papaparse.unparse`, or `downloadInBrowser` still reject to the caller without leaving the hook stuck in a loading state.

Resolves #7713
