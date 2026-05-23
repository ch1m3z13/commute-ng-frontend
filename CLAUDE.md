# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Tech Stack
- **Framework:** Vue 3 with Composition API and `<script setup>`
- **UI Library:** Ionic Vue 8 (iOS mode)
- **Styling:** Tailwind CSS 4 with custom CSS variables for Material Design 3 theming
- **Build Tool:** Vite 6
- **Auth:** Custom JWT-based auth (email/password registration & login)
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

### Styling System
- CSS variables defined in `src/styles/index.css` under `@theme`
- Tailwind colors mapped to these variables (e.g., `bg-primary` → `rgb(var(--primary))`)
- Google Fonts: Inter (body), Manrope (headlines), Material Symbols (icons)
- Ionic CSS utilities imported in `main.ts` for component styling

### Auth Flow (JWT)
- **Sign Up:** `LoginView` calls `authService.signIn()` or `authService.signUp()` with email + password
- **Token Storage:** JWT stored in localStorage under key `commute_ng_token`
- **Session:** `authService.getAccessToken()` returns the JWT; `isAuthenticated()` checks expiry
- **Logout:** `authService.signOut()` clears the stored token
- **API Auth:** `api.ts` automatically attaches `Authorization: Bearer <token>` header

### API Client (`src/lib/api.ts`)
- Fetch wrapper that adds `Authorization: Bearer <token>` header automatically
- Base URL from `VITE_API_BASE_URL` (defaults to `http://localhost:3001`)
- 401 responses trigger `sessionManager.handleExpiry()` which clears token and emits session event
- All endpoints use typed methods (e.g. `api.getMyProfile()`, `api.createCommute()`) — no raw `api.get()` calls in views
- List endpoints support optional `PaginationParams` (`page`, `pageSize`)
- Full API contract documented in `docs/api-contract.md`

### Error Handling
- `ApiClientError` extends `Error` with `statusCode` and optional `code` fields
- Views distinguish: 401 (auth), 403 (forbidden), 404 (not found), 422 (validation), 500+ (server), network errors
- Geocoding errors use `GeocodingError` with `kind: 'network' | 'server' | 'not_found'`

### Services
- `src/services/authService.ts` — Auth operations (sign in, sign up, sign out, session management)
- `src/services/sessionManager.ts` — Session state machine (active/expiring/expired) with event listeners

### Composables
- `src/composables/useAsyncState.ts` — Generic async state wrapper (data, loading, error, execute)
- `src/composables/useNotifications.ts` — Notification polling + SSE real-time stream
- `src/composables/useChat.ts` — Chat message fetch/send for a ride

### API Endpoints Used
| View/Composable | Method | Endpoint | Description |
|-----------------|--------|----------|-------------|
| authService | POST | `/api/users/register` | Register new user |
| authService | POST | `/api/users/login` | Login existing user |
| SetupIdentityView | POST | `/api/users` | Create user profile (onboarding) |
| VerificationView | GET | `/api/verification/status` | Check verification status |
| VerificationView | POST | `/api/verification/submit` | Submit verification documents |
| HomeView | GET | `/api/users/me` | Get current user profile |
| HomeView | GET | `/api/commutes/my` | Get my published commutes |
| HomeView | GET | `/api/rides/my-bookings` | Get my ride bookings |
| HomeView | GET | `/api/users/drivers/top-rated` | Get top-rated drivers |
| FindRideView | GET | `/api/geocode` | Geocode address search |
| RideResultsView | GET | `/api/commutes/match` | Search matching commutes |
| RideResultsView | POST | `/api/rides` | Request to book a ride |
| OfferRideView | GET | `/api/commutes/:id` | Get commute for editing |
| OfferRideView | POST | `/api/commutes` | Publish new commute |
| OfferRideView | PATCH | `/api/commutes/:id` | Update existing commute |
| MyBookingsView | GET | `/api/rides/my-bookings` | Get my bookings |
| MyBookingsView | PATCH | `/api/rides/:id/:action` | Cancel/complete booking |
| MyRequestsView | GET | `/api/rides/my-requests` | Get ride requests (driver) |
| MyRequestsView | PATCH | `/api/rides/:id/:action` | Accept/reject/cancel request |
| ChatView (composable) | GET | `/api/chat/:rideId` | Get chat messages |
| ChatView (composable) | POST | `/api/chat/:rideId` | Send chat message |
| AccountView | GET | `/api/users/me` | Get profile |
| AccountView | PATCH | `/api/users/me` | Update profile |
| EditPhoneView | GET/PATCH | `/api/users/me/phone` | Get/update phone |
| ManageVehicleView | GET/PATCH | `/api/users/me/vehicle` | Get/update vehicle |
| DriverProfileView | GET | `/api/users/:uid` | Get user public profile |
| useNotifications | GET | `/api/notifications` | Get all notifications |
| useNotifications | GET | `/api/notifications/unread-count` | Get unread count |
| useNotifications | PATCH | `/api/notifications/:id/read` | Mark as read |
| useNotifications | PATCH | `/api/notifications/read-all` | Mark all as read |
| useNotifications | DELETE | `/api/notifications/:id` | Delete notification |
| useNotifications | SSE | `/api/notifications/stream` | Real-time notification stream |
