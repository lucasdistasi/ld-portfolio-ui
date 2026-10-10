import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import reactX from 'eslint-plugin-react-x';
import reactDom from 'eslint-plugin-react-dom';
import tseslint from 'typescript-eslint';
import eslintConfigPrettier from 'eslint-config-prettier';

import { defineConfig, globalIgnores } from 'eslint/config';

export default defineConfig([
  globalIgnores(['coverage', 'dist', 'node_modules', 'src/shared/shadcn/**/*']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      ...tseslint.configs.recommendedTypeChecked,
      reactHooks.configs.flat.recommended,
      reactX.configs['recommended-typescript'],
      reactDom.configs.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      parserOptions: {
        ecmaVersion: 'latest',
        sourceType: 'module',
        project: ['./tsconfig.app.json', './tsconfig.node.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      globals: {
        ...globals.browser,
      },
    },
    rules: {
      '@typescript-eslint/await-thenable': 'warn', // Disallow awaiting a value that is not a Thenable
      '@typescript-eslint/no-explicit-any': 'warn', // Disallow the any type
      '@typescript-eslint/no-floating-promises': 'warn', // Require Promises to be handled appropriately
      '@typescript-eslint/no-namespace': 'warn', // Disallow TypeScript namespaces
      '@typescript-eslint/no-var-requires': 'warn', // Disallow require() style imports
      '@typescript-eslint/unbound-method': 'warn', // Disallow unbound methods
      '@typescript-eslint/no-misused-promises': 'warn', // Disallow Promises in places not designed to handle them
      '@typescript-eslint/no-unnecessary-type-assertion': 'warn', // Disallow type assertions that do not change the type of an expression
      '@typescript-eslint/no-unsafe-return': 'warn', // Disallow returning a value with type any from a function
      '@typescript-eslint/no-unused-vars': [
        'warn',
        {
          argsIgnorePattern: '^_',
        },
      ], // Detect unused variables
      '@typescript-eslint/prefer-as-const': 'warn', // Enforce the use of as const over literal type
      '@typescript-eslint/require-await': 'warn', // Disallow async functions which do not return promises and have no await expression
      '@typescript-eslint/restrict-template-expressions': 'warn', // Enforce template literal expressions to be of string type
      'no-console': 'warn',
      'react-hooks/exhaustive-deps': 'warn',
      'react-hooks/rules-of-hooks': 'error',
      'react-refresh/only-export-components': [
        'warn',
        {
          allowConstantExport: true,
        },
      ],
    },
  },

  // MUST be last
  eslintConfigPrettier,
]);
