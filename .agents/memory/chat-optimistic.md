---
name: Chat optimistic update pattern for SSE streaming
description: How to avoid flash of empty UI when SSE streaming ends and React Query refetches.
---

## Rule
When SSE stream ends, set the assistant message in the React Query cache optimistically before calling `invalidateQueries`. Do not rely on the refetch alone to show the message.

**Why:** `setIsStreaming(false)` and `setStreamingText("")` run synchronously in `finally`, clearing the visible streamed text. The subsequent `invalidateQueries` refetch is async — there's a render cycle where `streamingText` is gone and the query data hasn't updated yet. Combined with 304 caching issues this could result in the reply never appearing.

**How to apply:**
```ts
if (data.done) {
  // 1. Immediately put the full reply in cache
  queryClient.setQueryData(queryKey, (old) => [...(old || []), {
    id: Date.now(), role: "assistant", content: accumulatedResponse, ...
  }]);
  // 2. Invalidate so the server's persisted version replaces it
  queryClient.invalidateQueries({ queryKey });
}
// finally: setIsStreaming(false), setStreamingText("") — safe now
```

Track the accumulated response in a local `let accumulatedResponse = ""` string updated with each `data.content` chunk (not via React state).
