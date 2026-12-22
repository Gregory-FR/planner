# CLAUDE.md

Project instructions for Claude working in this repository.

## Version control

- Use git for all versioning.
- After every major feature is added, commit and push it to `origin`.
- Commit messages are **one line only**: no body, no trailers, no co-author or session lines, no AI attribution.
- The message is the name of what was added, or a brief one-sentence description if the feature needs more than a name.
  - Good: `Task list view`
  - Good: `Recurring tasks reschedule themselves after completion`
  - Bad: `feat: add task list view` followed by a paragraph and trailers

## Code structure

- Follow current industry-standard conventions for file and folder naming in the project's language and framework.
- Organize folders and modules using current industry-standard layouts, divided along SOLID principles:
  - **Single responsibility**: one reason to change per class or module.
  - **Open/closed**: extend behavior through new code, not edits to stable code.
  - **Liskov substitution**: subtypes must be usable wherever their base type is.
  - **Interface segregation**: small, focused interfaces over large general ones.
  - **Dependency inversion**: depend on abstractions; inject concrete implementations.
- Apply general OOP best practices: encapsulation, composition over inheritance, and clear separation between domain logic, persistence, and presentation.

## Stack

- **Language:** TypeScript everywhere.
- **Monorepo:** pnpm workspaces + Turborepo.
- **Frontend:** Next.js (App Router, React, Tailwind CSS) in `apps/web`.
- **Backend:** NestJS in `apps/api` (ESM, Vitest, oxlint).
- **Shared code:** `packages/shared` for types and contracts used by both apps.
- **Database:** PostgreSQL with Drizzle. Tables are in `apps/api/src/database/*.schema.ts`.
- **Login:** Better Auth, mounted inside the API at `/api/auth`.
- **Food text:** Gemini (`GeminiFoodInterpreter`), falling back to `RuleBasedFoodInterpreter`.
- **Calories:** USDA FoodData Central.

## Layout

```
apps/
  web/        Next.js frontend
  api/        NestJS API
packages/
  shared/     Shared types and contracts
```

- In `apps/api`, organize by feature module (`src/<feature>/`), each with its own controller, service, and repository behind an interface.
- In `apps/web`, features live in `src/features/<feature>/`; files in `src/app` only wire routes to them.
- Validation schemas and calculations used by both apps go in `packages/shared`.
- Every API route needs a login unless marked `@Public()`. Always scope queries by `householdId`.
- Put new shared libraries under `packages/`, named `@planner/<name>`.

## Testing

- Work test-first: write a failing test, then the code.
- Unit tests sit beside the code as `*.spec.ts(x)`. API end-to-end tests are in `apps/api/test` and run on an in-process Postgres, so no database is needed.
- Never call Gemini, USDA or a mail server from a test.

## Commands

Run from the repo root:

- `pnpm install`: install dependencies
- `pnpm dev`: run web and API in watch mode
- `pnpm build`: build everything
- `pnpm test`: run unit and end-to-end tests
- `pnpm lint`: lint everything
- `pnpm --filter @planner/api db:generate --name <change>`: write a migration after changing a table
- `pnpm db:migrate`: apply migrations

Each app also has its own `AGENTS.md` with framework notes; read it before working in that app.
