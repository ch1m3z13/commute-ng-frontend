# CommuteNG Frontend

Vue 3 / Ionic 8 mobile app for CommuteNG.

## Stack
- **Framework:** Vue 3 (Composition API, `<script setup>`)
- **UI Library:** Ionic Vue 8
- **Styling:** Tailwind CSS 4 (`@tailwindcss/vite` plugin)
- **Build Tool:** Vite 6
- **API Client:** Typed fetch wrapper (`src/lib/api.ts`)

## Build & Run
- **Development:** `npm run dev` (port 3000)
- **Build:** `npm run build` (runs `vue-tsc --noEmit && vite build`)
- **Build without type-check:** `npm run build:skip` (used in Docker)
- **Linting:** `npm run lint` (⚠️ Broken; missing `eslint.config.js`)

## Architecture
- `src/views/` — 19 Ionic pages. Every view **must** wrap content in `<ion-page>` + `<ion-content>`.
- `src/router/index.ts` — Route definitions, auth guard (`authService.isAuthenticated()`), tier gates.
- `src/lib/api.ts` — Typed API client. Auto-attaches Bearer token. Handles 401 → `sessionManager.handleExpiry()`.
- `src/services/authService.ts` — Token storage in `localStorage` as `commute_ng_token`.
- `src/services/sessionManager.ts` — 401 response handling, redirect to login.
- `src/composables/` — `useChat`, `useNotifications`, `useAsyncState`.
- `src/types/api.ts` — All API response/request types. Must stay in sync with backend.

## Conventions
- **Views:** Always `<ion-page>` + `<ion-content>`. Never raw `<div>` or `<nav>` for page layout.
- **API calls:** Use `api.*` methods from `src/lib/api.ts`. Never raw `fetch` or `axios`.
- **Theming:** CSS variables in `src/styles/index.css`, use Tailwind utility classes (e.g., `bg-primary`).
- **Route guards:** Public routes: `/splash`, `/login`, `/auth/callback`. Tier gates: `/offer-ride` requires `standard` verification.

## Environment
Create `.env` from `.env.example`. Required:
- `VITE_API_BASE_URL=http://localhost:3001` (must match backend port)

## Common Pitfalls
- **ESLint:** Do not fix linting until Flat Config migration is done.
- **Docker build:** Dockerfile runs `build:skip` (no `vue-tsc`). Type errors won't catch in Docker.
- **Type sync:** API types in `src/types/api.ts` must match backend response shapes exactly.
