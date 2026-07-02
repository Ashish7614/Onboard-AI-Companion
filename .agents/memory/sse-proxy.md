---
name: SSE proxy buffering on Replit
description: Replit's reverse proxy may buffer SSE/streaming responses unless told not to.
---

## Rule
Always add `X-Accel-Buffering: no` to SSE streaming responses.

**Why:** The Replit shared proxy is nginx-based and will buffer responses by default. Without this header, the client receives all SSE chunks at once at the end instead of in real-time, breaking the streaming UX.

**How to apply:**
```ts
res.setHeader("Content-Type", "text/event-stream");
res.setHeader("Cache-Control", "no-cache");
res.setHeader("Connection", "keep-alive");
res.setHeader("X-Accel-Buffering", "no");
```
