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

- **Node.js** >= 22
- **pnpm** >= 9

## 🚀 Setup

```bash
pnpm install
pnpm run dev
```

## 📜 Available scripts

| Script           | Description                     |
| :--------------- | :------------------------------ |
| `pnpm run dev`   | Start development server        |
| `pnpm run build` | Type-check and build for prod   |
| `pnpm run lint`  | Run ESLint                      |
| `pnpm run check` | ESLint + Prettier check         |
| `pnpm run fix`   | Auto-fix lint and format issues |

## ⚙️ GitHub Workflows

- **check-and-test.yml** — Runs on every pull request open or update, sends a Telegram notification, and executes the
  build and lint tasks.
- **main.yml** — Runs on every merge to main and executes the build and lint tasks.

## 🔑 Actions secrets

| Secret                       | Description                                                                               |
| :--------------------------- | :---------------------------------------------------------------------------------------- |
| **TELEGRAM_CHAT_ID**         | ID of the Telegram group where notifications will be sent.                                |
| **TELEGRAM_GH_PR_BOT_TOKEN** | Token of the Telegram bot used to send notifications when a pull request is created.      |
| **TELEGRAM_GH_PR_TOPIC_ID**  | ID of the Telegram topic where notifications will be sent when a pull request is created. |
