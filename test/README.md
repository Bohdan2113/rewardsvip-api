# Tests

Unit tests run with [Vitest](https://vitest.dev) in a Node environment.

- `npm test` — run once
- `npm run test:watch` — watch mode

This is an intentionally small **beachhead**: fast, infra-free unit tests of pure
logic (no DB, no Nest DI, no network). The `test/` directory is excluded from the
nest build; Vitest compiles and runs the specs.

Next tiers (not yet here): an integration tier against ephemeral Postgres/Redis
(e.g. testcontainers) for repository/service logic, and coverage of the
money-handling paths (wallet/transaction/wager math).
