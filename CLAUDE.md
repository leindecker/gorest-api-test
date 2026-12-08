# CLAUDE.md

## Goal
API tests for GoREST (`GET https://gorest.co.in/public/v3/users?page[size]=10`). The project starts simple and its
architecture will evolve in steps: **do not add extra layers** (services, custom fixtures, clients, factories, CI)
unless explicitly asked.

## Stack
- `@playwright/test` (only the built-in `request` fixture, no browsers)
- TypeScript with `strict: true`
- `ajv` + `ajv-formats` for contract validation (JSON Schema in `schemas/user.schema.ts`)
- All dependencies pinned to exact versions (no `^`/`~`)

## How to run
- `npm ci`: install dependencies
- `npm test`: run the tests
- `npm run typecheck`: `tsc --noEmit`
- `npm run test:report`: open the HTML report

## API format (v3)
`{ data: User[], meta: { has_more, next_cursor, total } }`; `id` is a UUID string; no `gender`; cursor pagination
(`meta.next_cursor` + `link` header, no `x-pagination-*` headers). Without `page[size]` the API returns 25 items.
If the real response diverges from this, tell the user before changing the schema.

## Rules
- Everything in English: code, test titles, messages and docs.
- No `if` before `expect`, no `waitForTimeout`, no `as any`.
- No hard-coded IDs or names in assertions (API data changes).
- In `JSONSchemaType`, required `T | null` fields use `anyOf` with a `null` branch (Ajv's type only accepts
  `nullable: true` on optional fields).
- Do not create a remote repository, push or open a PR unless asked.
