# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Tech Stack
- **Framework:** Vue 3 with Composition API and `<script setup>`
- **UI Library:** Ionic Vue 8 (iOS mode)
- **Styling:** Tailwind CSS 4 with custom CSS variables for Material Design 3 theming
- **Build Tool:** Vite 6
- **Auth:** Supabase Auth (Google + LinkedIn OAuth)
- **API:** Express.js backend at `http://localhost:3001/api`

## Development Commands
```bash
npm run dev          # Start dev server on port 3000
npm run build        # Type-check with vue-tsc, then build to dist/
npm run preview      # Preview built app
npm run lint         # ESLint with --fix
```

## Environment Variables
Create a `.env` file (see `.env.example`):
```
VITE_SUPABASE_URL=your-supabase-project-url
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
VITE_API_BASE_URL=http://localhost:3001
```

## Architecture

### Views Pattern
All views are located in `src/views/` and use `<ion-page>` wrapper. They follow a consistent pattern:
- `<ion-page>` + `<ion-content>` for Ionic structure
- `<script setup lang="ts">` for Composition API logic
- Static bottom navigation via fixed `<nav>` elements (no Ionic tab bar)

### Routing (`src/router/index.ts`)
- Vue Router 4 with lazy-loaded view components
- Route hierarchy: public → onboarding → authenticated → main app
- Global `beforeEach` guard checks `authService.isAuthenticated()` for protected routes
- OAuth callback handled at `/auth/callback` via `AuthCallbackView`

### Styling System
- CSS variables defined in `src/styles/index.css` under `@theme`
- Tailwind colors mapped to these variables (e.g., `bg-primary` → `rgb(var(--primary))`)
- Google Fonts: Inter (body), Manrope (headlines), Material Symbols (icons)
- Ionic CSS utilities imported in `main.ts` for component styling

### Auth Flow (Supabase)
- **Login:** `LoginView` calls `authService.signInWithGoogle()` or `authService.signInWithLinkedIn()`
- **OAuth Callback:** `/auth/callback` route handles Supabase OAuth redirect, stores session
- **Session:** `authService.getSession()` returns Supabase session; `getAccessToken()` for API auth
- **Logout:** `authService.signOut()` clears Supabase session

### API Client (`src/lib/api.ts`)
- Fetch wrapper that adds `Authorization: Bearer <token>` header automatically
- Base URL from `VITE_API_BASE_URL` (defaults to `http://localhost:3001`)
- 401 responses redirect to `/login`
- Methods: `api.get()`, `api.post()`, `api.patch()`, `api.delete()`

### Services
- `src/lib/supabase.ts` — Supabase client initialization
- `src/services/authService.ts` — Auth operations (sign in, sign out, session management)

### API Endpoints Used
| View | Endpoint |
|------|----------|
| SetupIdentityView | `POST /api/users` |
| VerificationView | `POST /api/verification/submit` |
| HomeView | `GET /api/commutes/search`, `GET /api/rides/my-bookings` |
| FindRideView | `GET /api/commutes/search` |
| RideResultsView | `GET /api/commutes`, `POST /api/rides` |
| OfferRideView | `POST /api/commutes` |
| MyBookingsView | `GET /api/rides/my-bookings` |
| MyRequestsView | `GET /api/rides/my-requests` |
| ChatView | `GET /api/chat/:rideId` |
| AccountView | `GET /api/users/me`, `PATCH /api/users/me` |
| EditPhoneView | `PATCH /api/users/me/phone` |
| ManageVehicleView | `PATCH /api/users/me/vehicle` |