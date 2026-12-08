# GoREST API Tests

API tests written with **Playwright Test + TypeScript** for the public [GoREST](https://gorest.co.in) users endpoint:

```bash
curl -g "https://gorest.co.in/public/v3/users?page[size]=10"
```

## What is tested

For `GET /users?page[size]=10`:

- **Status and page size**: returns `200`, a JSON `content-type` and exactly 10 users in `data`.
- **Response contract**: the body is validated against a JSON Schema (Ajv + ajv-formats). The schema covers the UUID
  `id`, a valid `email`, `status` as `active`/`inactive`, ISO 8601 dates and the `meta` block, and rejects extra fields.
- **Cursor pagination**: `meta.has_more` is `true`, `meta.next_cursor` is set and the `link` header points to the
  next page (`rel="next"`) keeping `page[size]=10`.

## Prerequisites

- [Node.js](https://nodejs.org) LTS (22 or later)

No browsers need to be installed: the tests only use Playwright's `request` fixture.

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

## Structure

```
├── playwright.config.ts   # baseURL, headers and reporters
├── schemas/
│   └── user.schema.ts     # types, JSON Schema and validateUsersResponse()
└── tests/
    └── users.spec.ts      # GET /users tests
```
