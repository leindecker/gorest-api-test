# GoREST API Tests

[![API tests](https://github.com/leindecker/gorest-api-test/actions/workflows/api-tests.yml/badge.svg)](https://github.com/leindecker/gorest-api-test/actions/workflows/api-tests.yml)

Automated API tests for the `/users` resource of the public [GoREST](https://gorest.co.in) v3 API, written with
**Playwright Test + TypeScript**.

📊 **Latest report (`master`):** https://leindecker.github.io/gorest-api-test/

## Tech stack

| Tool | Version | Purpose |
|---|---|---|
| [Node.js](https://nodejs.org) | 22 LTS | Runtime |
| [TypeScript](https://www.typescriptlang.org) | 7.0.2 | Typed test code, `strict: true` |
| [Playwright Test](https://playwright.dev/docs/api-testing) | 1.65.2 | Test runner and HTTP client (`request` fixture, no browsers) |
| [Ajv](https://ajv.js.org) + [ajv-formats](https://github.com/ajv-validator/ajv-formats) | 8.20.0 / 3.0.1 | JSON Schema contract validation (`uuid`, `email`, `date-time`) |
| [GitHub Actions](https://docs.github.com/actions) + [Pages](https://pages.github.com) | – | CI and published HTML report |

All dependencies are pinned to exact versions (no `^`/`~`) and locked in `package-lock.json`.

## Getting started

### 1. Prerequisites

- **Node.js 22 LTS** or later (`node -v`)
- A **GoREST API token** with the `users:read` and `users:write` scopes. Sign in at
  [gorest.co.in](https://gorest.co.in) to create one. Every request sends it as `Authorization: Bearer <token>`.

### 2. Install

```bash
git clone https://github.com/leindecker/gorest-api-test.git
cd gorest-api-test
npm ci
```

No browser download is needed: the suite only makes HTTP calls.

### 3. Configure the token

```bash
cp .env.example .env
```

Then edit `.env`:

```dotenv
GOREST_TOKEN=<your token>
```

`.env` is git-ignored and loaded by `playwright.config.ts`. Exporting `GOREST_TOKEN` in the shell works too.
**Never commit the token.**

### 4. Run the tests

```bash
npm test                                   # run the whole suite
npm run typecheck                          # type-check with tsc --noEmit
npx playwright test -g "should create a user"   # run a single test by title
```

### 5. Open the report

Every run writes an HTML report to `playwright-report/`:

```bash
npm run test:report
```

## What is tested

| Endpoint | Test | Checks |
|---|---|---|
| `GET /users?page[size]=10` | `should return 200 and 10 users` | `200`, JSON `content-type`, exactly 10 items in `data` |
| | `should match the response contract` | Body matches the JSON Schema: UUID `id`, valid `email`, `status` enum, ISO 8601 dates, `meta` block, no extra fields |
| | `should point to the next page` | `meta.has_more` is `true`, `meta.next_cursor` is set, `link` header has `rel="next"` and keeps `page[size]=10` |
| `POST /users` | `should create a user` | `201`, `User` contract, payload echoed back with `read_only: false`, `Location` header pointing to the new user |

Users created by the tests are deleted when each test ends.

## Architecture

The tests follow a small layered design: each layer has one job, and the test only describes the scenario.

```
 tests/users.spec.ts           scenario + assertions
        │ asks for fixtures by name
        ▼
 fixtures/api.fixture.ts       builds services, reads the token, cleans up created data
        │ provides
        ▼
 services/users.service.ts     HTTP calls (GET/POST/DELETE /users) with the bearer token
        │ uses
        ▼
 Playwright `request`          baseURL + Accept header from playwright.config.ts

 factories/ ──► builds request payloads (DTOs)
 schemas/   ──► validates response bodies (JSON Schema)
 dtos/      ──► shared request/response types
```

| Layer | Folder | Responsibility |
|---|---|---|
| **Tests** | `tests/` | One spec per resource. Arrange with a factory, act through a service, assert status, contract and data. |
| **Fixtures** | `fixtures/` | Extend Playwright's `test` with `usersService` and `createdUserIds`. Tests receive them as parameters. Anything pushed to `createdUserIds` is deleted after the test, even if it failed. |
| **Services** | `services/` | One class per resource, thin wrappers over `APIRequestContext` that return the raw `APIResponse`. No assertions, so tests decide what to check. |
| **Factories** | `factories/` | Build valid payloads with unique data (`randomUUID`), so runs never collide. Any field can be overridden. |
| **DTOs** | `dtos/` | TypeScript types for request and response bodies, shared by factories, services, schemas and tests. |
| **Schemas** | `schemas/` | JSON Schemas typed against the DTOs (`JSONSchemaType<T>`), compiled once on a shared Ajv instance. Validators return readable errors that show up in the failing `expect`. |

### Lifecycle of a test

Taking `should create a user` as an example:

1. Playwright sees `{ usersService, createdUserIds }` in the test signature and sets up the fixtures: `request` →
   `usersService` → `createdUserIds`.
2. The test builds a payload with `buildCreateUserRequest()` and calls `usersService.create(payload)`.
3. It asserts the status, validates the body with `validateUserResponse()` and compares the data with the payload.
4. It registers the new id in `createdUserIds`.
5. On teardown the fixture calls `DELETE /users/{id}` for every registered id.

### Conventions

- No `if` before `expect`, no `waitForTimeout`, no `as any`.
- No hard-coded ids or names in assertions: the API data changes.
- Configuration lives in `playwright.config.ts` (`baseURL`, `Accept` header, reporters) and secrets in `.env`.

## CI/CD (GitHub Actions)

`.github/workflows/api-tests.yml` runs `npm ci`, `npm run typecheck` and `npm test`:

- on every **pull request**, so the suite runs before merge;
- on every **push to `master`**, i.e. after each merge;
- **manually**, from *Actions → API tests → Run workflow*.

There is no schedule. Every run uploads the HTML report as the `playwright-report` artifact. Runs on `master` also
publish it to [GitHub Pages](https://leindecker.github.io/gorest-api-test/), even when tests fail. Each deploy
replaces the previous report.

Repository setup:

1. **Settings → Secrets and variables → Actions**: add the secret `GOREST_TOKEN`.
2. **Settings → Pages → Source**: **GitHub Actions**.
3. To block merges when tests fail: **Settings → Branches** (or **Rules → Rulesets**) on `master`, require a pull
   request and the status check **Typecheck and API tests**.

## Project structure

```
├── .github/workflows/
│   └── api-tests.yml        # CI: PRs, master pushes, manual run; report on Pages
├── dtos/
│   └── user.dto.ts          # request/response types for users
├── factories/
│   └── user.factory.ts      # builds valid, unique POST /users payloads
├── fixtures/
│   └── api.fixture.ts       # injects UsersService and deletes created users
├── schemas/
│   ├── ajv.ts               # shared Ajv instance (+ formats)
│   └── user.schema.ts       # User / users list JSON Schemas and validators
├── services/
│   └── users.service.ts     # GET/POST/DELETE /users with the bearer token
├── tests/
│   └── users.spec.ts        # GET /users and POST /users tests
├── .env.example             # template for the local .env (GOREST_TOKEN)
├── playwright.config.ts     # baseURL, headers, reporters, .env loading
├── package.json             # scripts: test, test:report, typecheck
└── tsconfig.json            # strict TypeScript, no emit
```
