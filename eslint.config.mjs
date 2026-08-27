import eslintPluginPrettierRecommended from 'eslint-plugin-prettier/recommended';
import globals from 'globals';
import tseslint from 'typescript-eslint';

/**
 * Flat config (ESLint v9+/v10) replacing the legacy `.eslintrc.js`, which no longer
 * runs under the installed ESLint major. The rule set mirrors the previous config:
 * typescript-eslint's (non-type-checked) `recommended` + Prettier, with the same
 * relaxations. `@typescript-eslint/interface-name-prefix` is intentionally dropped —
 * it was removed from typescript-eslint years ago and configuring it now errors.
 */
export default tseslint.config(
  {
    ignores: ['dist/**', 'node_modules/**', '@types/**', 'libs/common/src/prisma/.generated/**'],
  },
  ...tseslint.configs.recommended,
  eslintPluginPrettierRecommended,
  {
    languageOptions: {
      globals: { ...globals.node, ...globals.jest },
      sourceType: 'module',
    },
    rules: {
      '@typescript-eslint/explicit-function-return-type': 'off',
      '@typescript-eslint/explicit-module-boundary-types': 'off',
      '@typescript-eslint/no-explicit-any': 'off',

      // Legacy backlog: these rules currently flag ~114 pre-existing violations
      // scattered one-per-file across the codebase. Downgraded to `warn` so lint
      // can be enforced in CI now (prettier/formatting + any NEW errors block;
      // these stay visible without blocking). Burn the backlog down and ratchet
      // each back to `error` in follow-ups. Counts at adoption (2026-06-17):
      '@typescript-eslint/no-unused-vars': 'warn', //         68
      '@typescript-eslint/no-empty-object-type': 'warn', //   38 (mostly idiomatic empty DTOs / interface-extends)
      '@typescript-eslint/no-unsafe-function-type': 'warn', //  4
      '@typescript-eslint/no-namespace': 'warn', //            2 (global/Express augmentation)
      '@typescript-eslint/ban-ts-comment': 'warn', //          2
    },
  },
);
