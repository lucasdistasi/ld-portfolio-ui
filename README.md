# ld-portfolio-ui

![CI](https://github.com/lucasdistasi/ld-portfolio-ui/actions/workflows/main.yml/badge.svg)
![Check & Test](https://github.com/lucasdistasi/ld-portfolio-ui/actions/workflows/check-and-test.yml/badge.svg)

![React](https://img.shields.io/badge/React-19-58c4dc?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178c6?logo=typescript)
![Vite](https://img.shields.io/badge/Vite-8-646cff?logo=vite)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38bdf8?logo=tailwindcss)

Portfolio management dashboard built with React, TypeScript, and Vite.

## 🧩 Stack

- **React 19** — UI library
- **TypeScript 6** — type safety
- **Vite 8** — bundler and dev server
- **Tailwind CSS 4** — styling
- **React Router 7** — routing
- **TanStack React Query 5** — server state
- **Zustand 5** — client state
- **React Hook Form + Zod** — form validation
- **Recharts** — charts
- **shadcn/ui** — component primitives
- **Vitest** — testing
- **ESLint + Prettier** — linting and formatting
- **Husky + lint-staged** — pre-commit hooks

## 📋 Prerequisites

- **Node.js** >= 22.12
- **pnpm** 12.8.2

## 🚀 Setup

```bash
pnpm install
pnpm run dev
```

## 📜 Available scripts

| Script               | Description                                                   |
| :------------------- | :------------------------------------------------------------ |
| `pnpm dev`           | Start the development server                                  |
| `pnpm build`         | Type-check and build for production                           |
| `pnpm dev:mock`      | Start with local API fixtures (no backend services needed)    |
| `pnpm preview`       | Preview the production build                                  |
| `pnpm lint`          | Run ESLint                                                    |
| `pnpm lint:fix`      | Auto-fix ESLint issues                                        |
| `pnpm check`         | Run ESLint and check formatting with Prettier                 |
| `pnpm format`        | Format files with Prettier                                    |
| `pnpm fix`           | Auto-fix lint and formatting issues                           |
| `pnpm test`          | Run tests once with Vitest                                    |
| `pnpm test:e2e`      | Run Playwright browser smoke tests                            |
| `pnpm test:all`      | Generate coverage, run all Vitest tests, then Playwright E2E  |
| `pnpm test:watch`    | Run Vitest in watch mode                                      |
| `pnpm test:coverage` | Run Vitest and generate text, HTML, and LCOV coverage reports |

### Coverage reports

Run `pnpm test:coverage` to generate coverage reports without running E2E. Open `coverage/index.html` in a browser for
the detailed HTML report; the LCOV report is written to `coverage/lcov.info`. `pnpm test:all` generates the same
coverage reports before running E2E.

### Running all tests

Run `pnpm test:all` to generate coverage, execute the unit/component tests (including MSW-backed tests), and then run
the Playwright E2E tests. The E2E script starts the app in mock mode and installs Chromium if needed.

## 🎭 Mock API demo

Run `pnpm run dev:mock` to start the app with Mock Service Worker (MSW). Existing GET requests are served from typed
fixtures under `src/modules/mocks`; the regular `pnpm run dev` command continues to call the configured backend
services.
Unmocked requests to API origins return `501` in mock mode instead of reaching a backend. POST requests are not mocked.

## ⚙️ GitHub Workflows

- **check-and-test.yml** — Runs when a pull request is opened or updated. It sends a Telegram notification for PRs by
  contributors other than `lucasdistasi`, then calls the shared workflow to run lint, tests, optional E2E tests, and a
  production build.
- **main.yml** — Runs on pushes to `main` and calls the same shared workflow.

This project defines `pnpm test:e2e` for portfolio, Cedears, and Gold browser smoke tests against the local mock API.

## 🔑 Actions secrets

| Secret                       | Description                                                                               |
| :--------------------------- | :---------------------------------------------------------------------------------------- |
| **TELEGRAM_CHAT_ID**         | ID of the Telegram group where notifications will be sent.                                |
| **TELEGRAM_GH_PR_BOT_TOKEN** | Token of the Telegram bot used to send notifications when a pull request is created.      |
| **TELEGRAM_GH_PR_TOPIC_ID**  | ID of the Telegram topic where notifications will be sent when a pull request is created. |
