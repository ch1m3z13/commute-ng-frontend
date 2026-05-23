# CommuteNG Frontend — Codebase Overview

## Summary
This repository is the Vue 3 + Ionic frontend for **CommuteNG**, an Abuja-focused corporate commute/carpool application. The product is designed to connect verified professionals into ride-sharing commutes, with flows for onboarding, identity verification, searching for matches by route and time, offering rides, requesting rides, and managing bookings/profile data.

The frontend is not a generic ride-hailing app: the UI language, route names, support text, and API shape all point to a **verified executive commute network**. A developer joining this codebase should think of it as a single-page application that wraps a backend API and presents a polished mobile-first experience.

## Architecture
### Primary pattern
The app is a **route-driven single-page application** built with:
- **Vue 3** Composition API and `<script setup>`
- **Ionic Vue** for app shell, page structure, and mobile styling
- **Vue Router** for all navigation and access control
- A thin **service/client layer** around backend API calls

### Major subsystems
1. **App shell and routing**
   - `src/main.ts` boots Vue, installs Ionic Vue in iOS mode, imports global Ionic CSS, and mounts the app after the router is ready.
   - `src/App.vue` is intentionally tiny: it only provides `<ion-app>` and `<ion-router-outlet>`.
   - `src/router/index.ts` defines the full route map and a global guard.

2. **Authentication and session handling**
   - `src/services/authService.ts` manages JWT login/sign-up, token storage in `localStorage`, token decoding, expiry checks, and logout.
   - The router guard blocks every route except splash/login/auth-callback unless a valid JWT exists.
   - `src/lib/api.ts` attaches the JWT to requests automatically and force-logs the user out on HTTP 401.

3. **API access layer**
   - `src/lib/api.ts` is the shared HTTP client. It wraps `fetch`, normalizes JSON handling, raises typed errors, and exposes convenience methods for user/commute/geocode/matching-preference endpoints.
   - The frontend assumes a backend at `VITE_API_BASE_URL` or `http://localhost:3001`.

4. **Feature views**
   - Nearly all product behavior lives in page components under `src/views/`.
   - The views implement onboarding, verification, ride discovery, ride publishing, bookings, requests, account editing, driver profiles, and informational pages.
   - Many screens are presentational but still wire real API calls and navigation logic.

5. **Shared interaction helpers**
   - `src/composables/useChat.ts` wraps chat fetch/send operations.
   - `src/composables/useNotifications.ts` wraps notification fetching and a custom SSE-like stream connection.

### Technology stack
- **Language:** TypeScript
- **Framework:** Vue 3
- **Mobile UI:** Ionic Vue 8
- **Router:** vue-router 4 via `@ionic/vue-router`
- **Build:** Vite 6
- **Styling:** Tailwind CSS 4 with custom CSS theme variables
- **Dependencies:** minimal runtime dependencies, with no state-management library actually used in the current code despite Pinia being common in similar projects

### Execution start
The runtime starts at `src/main.ts`:
1. create Vue app
2. install Ionic Vue with `mode: 'ios'`
3. install router
4. wait for `router.isReady()`
5. mount to `#app`

That means route resolution is part of startup, and the splash/login flow is entirely client-side.

## Directory Structure
```text
project-root/
├── src/
│   ├── main.ts                 — App bootstrap
│   ├── App.vue                 — Root Ionic shell
│   ├── router/
│   │   └── index.ts            — Route table and auth guard
│   ├── lib/
│   │   └── api.ts              — Shared API client and request helpers
│   ├── services/
│   │   └── authService.ts      — JWT auth, token storage, session state
│   ├── composables/
│   │   ├── useChat.ts          — Chat fetch/send helper
│   │   └── useNotifications.ts — Notification state + stream connection
│   ├── styles/
│   │   └── index.css           — Theme tokens, animations, Tailwind setup
│   └── views/                  — All route-level screens
│       ├── SplashView.vue
│       ├── LoginView.vue
│       ├── AuthCallbackView.vue
│       ├── SetupIdentityView.vue
│       ├── VerificationView.vue
│       ├── VerificationProgressView.vue
│       ├── HomeView.vue
│       ├── FindRideView.vue
│       ├── RideResultsView.vue
│       ├── OfferRideView.vue
│       ├── MyBookingsView.vue
│       ├── MyRequestsView.vue
│       ├── ChatView.vue
│       ├── AccountView.vue
│       ├── EditPhoneView.vue
│       ├── ManageVehicleView.vue
│       ├── DriverProfileView.vue
│       ├── ActivityHistoryView.vue
│       └── SupportView.vue
├── package.json                — Vite/Vue/Ionic/Tailwind scripts and dependencies
├── vite.config.ts              — Build config
├── tailwind.config.js          — Tailwind config
├── tsconfig*.json              — TypeScript config
├── Dockerfile                  — Container build/runtime
├── nginx.conf                  — Production static serving config
└── index.html                  — Vite entry HTML
```

## Key Abstractions

### `authService`
- **File**: `src/services/authService.ts`
- **Responsibility**: Owns authentication state at the frontend boundary.
- **Interface**:
  - `signUp(email, password, displayName)` calls `/api/users/register` and stores the returned JWT.
  - `signIn(email, password)` calls `/api/users/login` and stores the JWT.
  - `signOut()` clears the token.
  - `getAccessToken()` reads token from `localStorage`.
  - `isAuthenticated()` decodes the JWT, checks expiry, and clears invalid tokens.
  - `getCurrentUser()` returns token payload claims.
- **Lifecycle**: Stateless module singleton; token persists across reloads via `localStorage`.
- **Used by**: Router guard, API client, login screen, onboarding screens, notifications composable.

### `api`
- **File**: `src/lib/api.ts`
- **Responsibility**: Shared backend client for all authenticated and unauthenticated API calls.
- **Interface**:
  - `request()` is the generic fetch wrapper.
  - `get/post/patch/delete()` convenience methods.
  - `getUserById()`, `getCommuteById()`, `searchCommutes()`, `geocode()`, `getMatchingPreferences()`, `updateMatchingPreferences()`, `updateAddresses()` are domain helpers.
- **Lifecycle**: Stateless singleton wrapper around `fetch`.
- **Used by**: Most views and both composables.
- **Important behavior**: On 401, it signs out and hard-redirects to `/login`, so session expiry is handled centrally rather than per-screen.

### Router auth guard
- **File**: `src/router/index.ts`
- **Responsibility**: Prevents access to protected routes unless the JWT is valid.
- **Interface**: `beforeEach(...)` checks `authService.isAuthenticated()`.
- **Lifecycle**: Installed once at router creation.
- **Used by**: Entire route tree.
- **Important behavior**: Only `/splash`, `/login`, and `/auth/callback` are public. Everything else requires authentication.

### `useChat`
- **File**: `src/composables/useChat.ts`
- **Responsibility**: Encapsulates message fetching and sending for ride chat.
- **Interface**:
  - `messages`, `isLoading`, `error`
  - `sendMessage(rideId, message)`
  - `fetchMessages(rideId)`
  - `refreshMessages(rideId)`
- **Lifecycle**: Intended to be created per-view/use case.
- **Used by**: Chat-related screens, though the current `ChatView` is still mostly placeholder UI.

### `useNotifications`
- **File**: `src/composables/useNotifications.ts`
- **Responsibility**: Tracks notification list and unread count, and listens to real-time updates.
- **Interface**:
  - state refs: `notifications`, `unreadCount`, `isLoading`, `error`, `connected`
  - actions: `fetchAllNotifications`, `fetchUnreadCount`, `markAsRead`, `markAllAsRead`, `deleteNotification`, `connectSSE`, `disconnectSSE`
- **Lifecycle**: Created in a component and cleaned up via `onUnmounted`.
- **Used by**: Notification UI that is not present in the current file list.
- **Important behavior**: Uses a fetch-based stream reader instead of native `EventSource` because custom auth headers are required.

### `HomeView`
- **File**: `src/views/HomeView.vue`
- **Responsibility**: Main dashboard after login/verification.
- **Interface**: Fetches user profile, upcoming commutes, bookings, and top-rated drivers on mount.
- **Lifecycle**: Loads data once on mount; renders static navigation shortcuts.
- **Used by**: Main authenticated landing page.
- **Important behavior**: It is simultaneously a dashboard, commute summary, booking summary, and driver discovery entry point.

### `FindRideView`
- **File**: `src/views/FindRideView.vue`
- **Responsibility**: Collects pickup/destination input, geocodes both addresses, and routes to results.
- **Interface**:
  - debounced address suggestions
  - geocode helper
  - `handleSearch()` builds query params and navigates to `/ride-results`
- **Lifecycle**: Pure page-state component; no backend writes.
- **Used by**: Passengers looking for a commute match.
- **Important behavior**: Matching depends on exact coordinates, not just free-text search.

### `OfferRideView`
- **File**: `src/views/OfferRideView.vue`
- **Responsibility**: Lets a driver create or edit a commute offer.
- **Interface**:
  - route-aware `isEditing`
  - geocoded start/destination
  - recurring schedule and matching preference controls
  - `handlePublish()` posts or patches commute data
- **Lifecycle**: Loads existing commute when `commuteId` is present in route params.
- **Used by**: Drivers creating offers and editing them.
- **Important behavior**: Payload includes route geometry, car details, recurrence, pickup radius, and time flexibility, which suggests backend matching is designed to be spatially and temporally constrained.

### `RideResultsView`
- **File**: `src/views/RideResultsView.vue`
- **Responsibility**: Displays commute matches and allows passengers to request a ride.
- **Interface**:
  - parses search query params
  - calls `api.searchCommutes(...)`
  - classifies match quality from match score
  - `requestRide(match)` posts a ride request
- **Lifecycle**: Fetches matches on mount.
- **Used by**: Passenger search flow.
- **Important behavior**: The UI assumes the backend returns detour metrics, time delta, seat counts, and a numeric match score.

### `AccountView`
- **File**: `src/views/AccountView.vue`
- **Responsibility**: Profile overview and profile editing entry point.
- **Interface**:
  - loads `/api/users/me`
  - supports editing display name
  - sign out action via `authService`
- **Lifecycle**: Fetches user data on mount and toggles between view/edit states locally.
- **Used by**: Account management.
- **Important behavior**: The account screen only edits the fields the UI exposes; it is intentionally narrow.

## Data Flow
### 1) Authentication and onboarding
1. The app opens on `/splash`, which auto-redirects to `/login` after a short delay.
2. `LoginView` lets the user sign in or sign up using email/password.
3. `authService.signIn()` or `authService.signUp()` stores the JWT in `localStorage`.
4. After authentication, the app routes to `/setup-identity`.
5. `SetupIdentityView` collects legal name, mobile number, and NIN, pre-filling any existing profile via `GET /api/users/me`.
6. It submits the onboarding payload to `POST /api/users`, then navigates to `/verification`.
7. `VerificationView` checks `GET /api/verification/status`; verified users are redirected to `/home`, otherwise they continue to progress tracking.

### 2) Protected app access
1. The router guard checks `authService.isAuthenticated()` on every navigation.
2. If the route is not public and the token is missing/expired, the app redirects to `/login`.
3. If any API request returns 401, `api.request()` clears the token and sends the browser to `/login`.
4. This dual-layer protection means both routing and backend enforcement can fail safely.

### 3) Ride search flow
1. `FindRideView` accepts pickup and destination addresses.
2. It debounces input and calls `api.geocode()` to resolve coordinates.
3. Once both points are geocoded, it navigates to `/ride-results` with the route/time/shift details in the query string.
4. `RideResultsView` reads the query params and calls `api.searchCommutes()` with coordinates, shift, and desired time.
5. The backend returns matches with commute details, detour distances, seat counts, and match scores.
6. The user can request a ride; the screen posts to `POST /api/rides` with commute ID, match score, and detour metadata.
7. The user is then sent to `/my-bookings`.

### 4) Ride publishing flow
1. `OfferRideView` gathers route, vehicle, schedule, recurrence, and matching preference data.
2. It geocodes start and destination addresses similarly to the search flow.
3. If editing, it loads the commute by ID with `GET /api/commutes/:id`.
4. Submission sends a payload to either `POST /api/commutes` or `PATCH /api/commutes/:id`.
5. The backend is expected to persist not just the route but also car metadata, recurring days, pickup radius, and time flexibility.

### 5) Driver/passenger management flows
1. `MyBookingsView` fetches `GET /api/rides/my-bookings`.
2. The user can cancel or complete a booking using `PATCH /api/rides/:id/cancel` or `PATCH /api/rides/:id/complete`.
3. `MyRequestsView` fetches `GET /api/rides/my-requests`.
4. Drivers can accept, reject, complete, or cancel a request via matching ride action endpoints.
5. `DriverProfileView` loads a user by ID for profile inspection from results screens.
6. `AccountView`, `EditPhoneView`, and `ManageVehicleView` update specific profile fields via `/api/users/me`, `/api/users/me/phone`, and `/api/users/me/vehicle`.

## Non-Obvious Behaviors & Design Decisions
- **This is a verified corporate commute network, not a generic ride-hailing app.** The language in the UI and support page repeatedly emphasizes executives, verification, and professional commutes.
- **The app relies heavily on backend matching logic.** The frontend does not compute route matches itself; it only collects geocoded coordinates and displays backend scores/detours.
- **Authentication is JWT-only and entirely client-managed.** There is no refresh-token flow, no Vuex/Pinia auth store, and no OAuth implementation in the active code path.
- **The app uses local UI state more than global state.** Most screens fetch on mount and keep their own refs; this keeps the code simple but duplicates request logic.
- **Some code is intentionally incomplete or placeholder-like.**
  - `ChatView` exists but is mostly a shell.
  - `ActivityHistoryView` is informational only.
  - `SupportView` is static content.
  - `useNotifications` is more advanced than the UI currently suggests and appears prepared for future notification surfaces.
- **`useNotifications` uses a custom fetch-stream connection rather than native `EventSource`.** That is a practical workaround for auth headers, but the implementation is more fragile than standard SSE and uses a marker object instead of a true connection handle.
- **`api.request()` parses JSON manually after reading `response.text()`.** This avoids double-consumption of response bodies but means non-JSON responses would fail unless the backend always returns JSON or empty bodies.
- **The UI assumes a geocoding endpoint exists.** Search and commute creation both depend on `/api/geocode`, which is a key backend capability even though the frontend only treats it as a convenience method.
- **The route guard is path-based, not name-based or meta-based.** That makes it straightforward, but adding new public routes requires manual updates to the public route list.
- **The home screen is overloaded with summary data.** It fetches user, commutes, bookings, and top-rated drivers in parallel, which makes it a central dashboard rather than a pure landing page.
- **Several views use hardcoded labels like “Verified Executive” and “Abuja.”** The app is clearly domain-specific and not intended to be parameterized for multiple cities or organizations without larger changes.

## Module Reference
| File | Purpose |
|------|---------|
| `src/main.ts` | Vue + Ionic app bootstrap |
| `src/App.vue` | Root app shell with Ionic router outlet |
| `src/router/index.ts` | Route table and auth protection |
| `src/services/authService.ts` | JWT sign-in/sign-up/session helper |
| `src/lib/api.ts` | Shared API client and domain-specific API helpers |
| `src/composables/useChat.ts` | Chat message state and API calls |
| `src/composables/useNotifications.ts` | Notification state and real-time stream handling |
| `src/styles/index.css` | Theme variables, animations, and shared styling primitives |
| `src/views/SplashView.vue` | Startup splash and redirect |
| `src/views/LoginView.vue` | Email/password login and sign-up |
| `src/views/AuthCallbackView.vue` | Auth redirect gate |
| `src/views/SetupIdentityView.vue` | Post-auth profile bootstrap |
| `src/views/VerificationView.vue` | Verification status screen |
| `src/views/VerificationProgressView.vue` | Verification progress screen |
| `src/views/HomeView.vue` | Authenticated dashboard |
| `src/views/FindRideView.vue` | Passenger commute search form |
| `src/views/RideResultsView.vue` | Match results and ride request action |
| `src/views/OfferRideView.vue` | Driver commute publishing/editing form |
| `src/views/MyBookingsView.vue` | Passenger booking management |
| `src/views/MyRequestsView.vue` | Driver request management |
| `src/views/ChatView.vue` | Ride chat page placeholder |
| `src/views/AccountView.vue` | Profile overview and editing |
| `src/views/EditPhoneView.vue` | Phone number edit form |
| `src/views/ManageVehicleView.vue` | Vehicle details editor |
| `src/views/DriverProfileView.vue` | Public driver profile lookup |
| `src/views/ActivityHistoryView.vue` | Past activity placeholder |
| `src/views/SupportView.vue` | Safety/help guidance |

## Suggested Reading Order
1. `src/router/index.ts` — Best first read for understanding the app’s navigation and access control.
2. `src/services/authService.ts` — Shows how identity and session state are handled.
3. `src/lib/api.ts` — Explains how all backend communication is standardized.
4. `src/views/LoginView.vue` and `src/views/SetupIdentityView.vue` — Reveal the onboarding flow.
5. `src/views/FindRideView.vue` and `src/views/RideResultsView.vue` — Show the core passenger matching loop.
6. `src/views/OfferRideView.vue` and `src/views/MyRequestsView.vue` — Show the driver-side commute publishing and request management flow.

## Bottom Line
CommuteNG is a mobile-first corporate commute marketplace for verified professionals, centered around Abuja. Its frontend is built to guide users through authentication, identity verification, commute creation, geospatial matching, and ride lifecycle management, all through a compact Ionic Vue SPA backed by a JWT-secured REST API.
