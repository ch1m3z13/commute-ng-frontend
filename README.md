# CommuteNG Frontend

Mobile-first web client for CommuteNG — the carpooling platform for Abuja
professionals. Built as an installable PWA on top of Vue 3 + Ionic.

## Tech Stack

- **Framework:** Vue 3 (Composition API, `<script setup>`)
- **UI Library:** Ionic Vue 8
- **Styling:** Tailwind CSS 4 (via `@tailwindcss/vite`)
- **Build Tool:** Vite 6
- **Routing:** Vue Router 4, with auth and verification-tier guards
- **Maps:** Leaflet 1.9 on OpenStreetMap tiles
- **PWA:** `vite-plugin-pwa` (auto-updating service worker, install prompt)
- **Language:** TypeScript (strict)

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Configure the environment. Copy `.env.example` to `.env`:

   ```bash
   cp .env.example .env
   ```

   `VITE_API_BASE_URL` must point at the backend API (port `3001` by default):

   ```
   VITE_API_BASE_URL=http://localhost:3001
   ```

3. Make sure the backend is running — see
   [commute-ng-backend](https://github.com/ch1m3z13/commute-ng-backend).
   The database schema is created automatically on the backend's first run.

4. Start the dev server:

   ```bash
   npm run dev
   ```

   The app runs at `http://localhost:3000`.

## Commands

```bash
npm run dev            # Vite dev server, port 3000
npm run build          # vue-tsc --noEmit && vite build
npm run build:skip     # vite build only (used by the Docker build)
npm run preview        # serve the production build
npm test               # Vitest (happy-dom + MSW)
npm run test:coverage  # Vitest with coverage
npm run lint           # ESLint
```

## Project Structure

- `src/views/` — Ionic pages (Home, FindRide, OfferRide, Verification, Chat,
  Admin, Account settings). Every view wraps its content in `<ion-page>` +
  `<ion-content>`.
- `src/components/` — Reusable UI: `MapLocationPicker`, `NotificationBell`,
  `InstallPromptBanner`, `SessionExpiredModal`.
- `src/router/index.ts` — Routes, auth guard, and verification-tier gates.
- `src/lib/api.ts` — Typed API client. Attaches the Bearer token and routes 401s
  through `sessionManager`. All API calls go through this, never raw `fetch`.
- `src/services/` — Token storage (`authService`) and session expiry handling.
- `src/composables/` — `useChat`, `useNotifications`, `useHomeOffice`,
  `useInstallPrompt`, `useAsyncState`.
- `src/types/api.ts` — API request/response types; kept in sync with the backend.
- `src/styles/index.css` — Tailwind entry point and Ionic theme variables.

## Notes

- **Tests** run in `happy-dom` with MSW intercepting API calls, so no backend or
  network access is required.
- **Type checking** is part of `npm run build`; `build:skip` exists only for the
  Docker image, where type errors would otherwise block the container build.
- **API types** in `src/types/api.ts` must match the backend response shapes.
  A change to a response shape is a change in both repos.
