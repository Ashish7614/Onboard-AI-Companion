---
name: Chat messages stale 304 cache bug
description: Express + browser HTTP cache returning 304 for list endpoints that change after mutations, causing React Query to use stale cached data.
---

## Rule
Any GET endpoint whose data changes as a result of a POST/PUT/DELETE in the same session must set `Cache-Control: no-store`.

**Why:** Express doesn't disable HTTP caching by default. The browser caches the first GET response with an ETag. After a mutation, React Query's `invalidateQueries` triggers a refetch, but the browser sends `If-None-Match` and the server responds 304. The browser returns the old cached body — React Query stores that stale data, so the UI never shows the new records.

**How to apply:** In any route handler that returns a list that can be mutated:
```ts
res.setHeader("Cache-Control", "no-store");
res.json(data);
```

Affected endpoints in this project: GET /chat/messages, GET /tasks.
