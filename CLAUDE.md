# CLAUDE.md

## Goal
API tests for the GoREST v3 API: `GET /users?page[size]=10` and `POST /users` (success scenario). The architecture
evolves in steps: add new layers (clients, CI, ...) only when explicitly asked.

## Stack
- `@playwright/test` (only the built-in `request` fixture, no browsers)
- TypeScript with `strict: true`
- `ajv` + `ajv-formats` for contract validation (JSON Schema in `schemas/user.schema.ts`)
- All dependencies pinned to exact versions (no `^`/`~`)

## Layers
- `dtos/`: request/response types. `factories/`: valid payloads with unique data (overrides allowed).
- `services/`: one class per resource, thin wrappers over `APIRequestContext` returning `APIResponse` (no asserts).
- `fixtures/api.fixture.ts`: injects services; tests that create data push ids to `createdUserIds` for cleanup.
- `schemas/`: JSON Schemas + `validate*` functions, all on the shared Ajv instance in `schemas/ajv.ts`.
- All tests go through `UsersService`, which sends the bearer token on every call (GET included).

## Auth
All tests need `GOREST_TOKEN` (scopes `users:read` and `users:write`) from `.env` (git-ignored, see `.env.example`) or the shell.
Never commit or print the token.

## How to run
- `npm ci`: install dependencies
- `npm test`: run the tests
- `npm run typecheck`: `tsc --noEmit`
- `npm run test:report`: open the HTML report

## API format (v3)
`{ data: User[], meta: { has_more, next_cursor, total } }`; `id` is a UUID string; no `gender`; cursor pagination
(`meta.next_cursor` + `link` header, no `x-pagination-*` headers). Without `page[size]` the API returns 25 items.
`POST /users` takes `{ name, email, status? }` and returns 201 with a `User` (`read_only: false`) and a `Location`
header; `DELETE /users/{id}` returns 204. Spec at `https://gorest.co.in/public/v3/openapi.json`.
If the real response diverges from this, tell the user before changing the schema.

## CI
`.github/workflows/api-tests.yml`: runs on `pull_request`, `push` to `master` and `workflow_dispatch` (**no
schedule**). Needs the repository secret `GOREST_TOKEN`. Uploads `playwright-report/` as an artifact; `master` runs
also deploy it to GitHub Pages (https://leindecker.github.io/gorest-api-test/, Pages source: GitHub Actions).

## Rules
- Everything in English: code, test titles, messages and docs.
- No `if` before `expect`, no `waitForTimeout`, no `as any`.
- No hard-coded IDs or names in assertions (API data changes).
- In `JSONSchemaType`, required `T | null` fields use `anyOf` with a `null` branch (Ajv's type only accepts
  `nullable: true` on optional fields).
- Do not create a remote repository, push or open a PR unless asked.
