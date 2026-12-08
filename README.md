# GoREST API Tests

API tests written with **Playwright Test + TypeScript** for the public [GoREST](https://gorest.co.in) v3 API:

```bash
curl -g "https://gorest.co.in/public/v3/users?page[size]=10" -H "Authorization: Bearer $GOREST_TOKEN"

curl -X POST "https://gorest.co.in/public/v3/users" \
  -H "Authorization: Bearer $GOREST_TOKEN" -H "Content-Type: application/json" \
  -d '{"name":"Aarav Sharma","email":"aarav.sharma@example.com"}'
```

## What is tested

For `GET /users?page[size]=10`:

- **Status and page size**: returns `200`, a JSON `content-type` and exactly 10 users in `data`.
- **Response contract**: the body is validated against a JSON Schema (Ajv + ajv-formats). The schema covers the UUID
  `id`, a valid `email`, `status` as `active`/`inactive`, ISO 8601 dates and the `meta` block, and rejects extra fields.
- **Cursor pagination**: `meta.has_more` is `true`, `meta.next_cursor` is set and the `link` header points to the
  next page (`rel="next"`) keeping `page[size]=10`.

For `POST /users`:

- **Create a user (success)**: sends a payload with a unique email from the factory and expects `201`, a valid `User`
  contract, the payload echoed back with `read_only: false` and a `Location` header for the new user. The user is
  deleted after the test.

## Prerequisites

- [Node.js](https://nodejs.org) LTS (22 or later)

- A GoREST API token with the `users:read` and `users:write` scopes (sign in at [gorest.co.in](https://gorest.co.in)
  to create one), sent on every request

No browsers need to be installed: the tests only use Playwright's `request` fixture.

## Token

Copy `.env.example` to `.env` and set the token (`.env` is git-ignored and loaded by `playwright.config.ts`):

```bash
cp .env.example .env
# GOREST_TOKEN=<your token>
```

Exporting `GOREST_TOKEN` in the shell works too.

## Running

```bash
npm ci              # install dependencies at the exact versions in package-lock.json
npm test            # run the tests
npm run typecheck   # type-check with TypeScript
```

## Report

Every run writes an HTML report to `playwright-report/`. To open it:

```bash
npm run test:report
```

## CI (GitHub Actions)

`.github/workflows/api-tests.yml` runs `npm ci`, `npm run typecheck` and `npm test`:

- on every **pull request**, so the suite runs before merge;
- on every **push to `master`** (i.e. after each merge);
- **manually**, from the Actions tab (*API tests* → *Run workflow*).

There is no schedule. Every run uploads the HTML report as the `playwright-report` artifact. Runs on `master` also
publish it to GitHub Pages, even when tests fail: **https://leindecker.github.io/gorest-api-test/** (always the
latest `master` run; each deploy replaces the previous one).

Setup in the GitHub repository:

1. **Settings → Secrets and variables → Actions → New repository secret**: `GOREST_TOKEN` with your token.
2. To block merging when the tests fail: **Settings → Branches** (or **Rules → Rulesets**) on `master`, require a pull
   request and the status check **Typecheck and API tests**.
3. **Settings → Pages → Build and deployment → Source**: **GitHub Actions**.

## Structure

```
├── .github/workflows/
│   └── api-tests.yml        # CI: PRs, master pushes, manual run; report on Pages
├── playwright.config.ts     # baseURL, headers, reporters, .env loading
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
│   └── users.service.ts     # GET/POST/DELETE /users (with the bearer token)
└── tests/
    └── users.spec.ts        # GET /users and POST /users tests
```
