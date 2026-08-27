import tsconfigPaths from 'vite-tsconfig-paths';
import { defineConfig } from 'vitest/config';

// Vitest harness for fast, infra-free unit tests of PURE backend logic — no DB, no
// Nest DI, no network. (Integration tests against ephemeral Postgres/Redis are a
// separate, later tier.) `tsconfigPaths` resolves the `@app/common` alias from
// tsconfig.json. Tests live in `test/`, which is excluded from the nest build.
export default defineConfig({
  plugins: [tsconfigPaths()],
  test: {
    environment: 'node',
    include: ['test/**/*.{test,spec}.ts'],
    clearMocks: true,
    restoreMocks: true,
  },
});
