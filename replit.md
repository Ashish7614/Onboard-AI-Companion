# New Hire Onboarding Companion

An AI-powered onboarding companion for IT company new hires (software developers, cybersecurity engineers, HR/talent acquisition). Guides employees through their first weeks with a personalized task checklist, AI chat support, and an HR progress dashboard.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port from workflow)
- `pnpm --filter @workspace/onboarding-app run dev` — run the frontend (port from workflow)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string (auto-provisioned)
- Required env: `OPENAI_API_KEY` — for AI companion chat (GPT-4o-mini)
- Required env: `CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, `VITE_CLERK_PUBLISHABLE_KEY` — Clerk auth (auto-provisioned)

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite + Tailwind + shadcn/ui
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Auth: Clerk (email/password)
- AI: OpenAI GPT-4o-mini (streaming SSE)
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — single source of truth for API contracts
- `lib/db/src/schema/` — Drizzle DB tables: users, onboarding_tasks, chat_messages
- `artifacts/api-server/src/routes/` — Express route handlers (users, tasks, chat, admin)
- `artifacts/api-server/src/lib/taskTemplates.ts` — role-based task assignment logic
- `artifacts/onboarding-app/src/pages/` — React pages (home, dashboard, chat, admin, profile)
- `artifacts/onboarding-app/src/App.tsx` — Clerk provider + wouter routing

## Architecture decisions

- Task templates are assigned at JIT user creation (when they first hit GET /users/me) based on job role
- Chat uses SSE streaming — the `/api/chat/send` endpoint returns `text/event-stream`; consumed with raw `fetch` on the client (not a generated hook)
- Clerk auth is cookie-based for web — no Bearer tokens on browser API calls
- All users can view the admin dashboard; role enforcement is a future enhancement
- OpenAI GPT-4o-mini used for cost efficiency; upgrade to GPT-4o if needed

## Product

- New hire onboarding checklist auto-personalized by job role (developer, cybersecurity, HR)
- AI companion chat with streaming responses, pre-loaded with hire context and task status
- HR/manager dashboard with progress stats across all hires, per-user task drill-down
- Profile setup to enter department, job role (triggers role-specific task assignment), start date

## Gotchas

- After any OpenAPI spec change, run codegen before building: `pnpm --filter @workspace/api-spec run codegen`
- After any DB schema change, run `pnpm run typecheck:libs` before leaf artifact typechecks
- Chat streaming uses raw fetch — do NOT use `useSendChatMessage` hook for sending messages
- Clerk proxy path is hardcoded to `/api/__clerk` — do not change
- `VITE_CLERK_PROXY_URL` is empty in dev (intentional) and auto-set in prod

## User preferences

- Use Cursor IDE locally for development
- OpenAI API key provided by user (GPT-4o-mini model)
- Targets IT company with software developers, cybersecurity engineers, HR/talent acquisition roles
