# CommuteNG Incremental Implementation Roadmap

This roadmap breaks the product work into phases so the project can be improved safely and incrementally.

## How to use this roadmap
- Complete one phase before moving to the next.
- Keep the order unless there is a blocking dependency.
- Update the checklist as each task is finished.
- Use this file as the source of truth for implementation planning.

---

## Phase 1 — P0 Stability and Completeness

### Goals
Make the app feel complete, prevent broken flows, and remove the most visible rough edges.

### Tasks
- [x] Add clear primary and secondary CTAs to placeholder or weak screens
- [x] Add actionable empty states for bookings, requests, messages, and activity
- [x] Standardize headers, footers, and bottom navigation across all views
- [x] Remove or wire dead buttons and non-functional controls
- [x] Add a startup auth loading state to prevent route flicker
- [x] Improve 401/session-expiry handling with a user-friendly flow
- [x] Standardize API response contracts for the core ride and profile flows

### Exit criteria
- Every page has a clear next action.
- Navigation feels consistent across the app.
- Session expiry no longer feels abrupt or confusing.
- Core API responses are predictable.

---

## Phase 2 — P1 Bug Cleanup and Product Polish

### Goals
Harden the user flows and reduce confusing behavior.

### Tasks
- [x] Harden geocoding and ride search error handling
- [x] Validate route and query params before loading ride results
- [x] Simplify and polish bookings and requests screens
- [x] Replace browser alerts and confirms with in-app feedback patterns
- [x] Improve edit-profile, phone, and vehicle update flows
- [x] Replace `any` types with proper interfaces in shared and page code
- [x] Reduce duplicated loading and error logic across views
- [x] Decide whether chat is MVP-placeholder or active and wire it accordingly
- [x] Review and stabilize notification streaming logic

### Exit criteria
- Search and booking flows fail gracefully.
- Forms provide proper success and error feedback.
- Shared code uses explicit types instead of `any`.
- Chat and notifications have a clear implementation status.

---

## Phase 3 — P2 Nigeria-Wide Generalization

### Goals
Keep Abuja as the launch city while making the software usable in any part of Nigeria.

### Tasks
- [ ] Remove hardcoded Abuja-only copy from UI text
- [ ] Replace city examples with config-driven location data
- [ ] Introduce country, city, state, and service-area configuration
- [ ] Make geocoding and commute matching region-aware
- [ ] Store city and region metadata on users and commutes
- [ ] Update onboarding and support copy for national reuse
- [ ] Keep Abuja as the launch city while making the platform multi-city ready

### Exit criteria
- The app no longer assumes Abuja in its product copy.
- City-specific behavior is driven by configuration.
- A new Nigerian city can be added without major UI rewrites.

---

## Phase 4 — P3 Backend Integration Hardening

### Goals
Make the frontend/backend boundary predictable and maintainable.

### Tasks
- [ ] Define a formal API contract for auth, profile, commute, ride, and notification flows
- [ ] Align frontend types and response handling to the contract
- [ ] Add contract tests for the critical flows
- [ ] Verify failure paths for missing data, invalid IDs, and unauthorized access
- [ ] Standardize pagination and filtering for list endpoints
- [ ] Document the backend endpoints the frontend depends on

### Exit criteria
- Core endpoints behave consistently.
- Frontend types match the backend contract.
- Failure modes are tested and documented.
- Long lists are paginated.

---

## Phase 5 — P4 AWS Deployment

### Goals
Deploy the app affordably and safely using AWS credits.

### Tasks
- [x] Choose the frontend hosting strategy — nginx on Lightsail (single origin, no mixed content)
- [x] Choose the backend hosting strategy — Lightsail micro instance with Docker
- [x] Set up production environment on Lightsail
- [x] Deploy frontend via nginx serving static files + API proxy to backend
- [x] Deploy backend via Docker container on port 3001
- [x] Add logging, uptime checks, and basic monitoring
- [x] Validate the full deployment end-to-end

### Exit criteria
- Frontend and backend served from single origin (no mixed content)
- nginx proxies /api/* to backend container
- Backend runs in Docker with persistent SQLite volume
- JWT secret persisted across container restarts
- Health checks pass for both frontend and backend
- App accessible at http://98.91.62.185/

### Architecture
```
Users → http://98.91.62.185/ (Lightsail nginx)
  ├── /           → frontend static files (SPA)
  ├── /api/*      → proxy → http://127.0.0.1:3001 (Docker)
  └── /health     → proxy → http://127.0.0.1:3001/health
```

### Notes
- No domain name — using bare IP address
- No HTTPS — would require a domain for ACM/Let's Encrypt
- S3+CloudFront frontend deployment was set up but abandoned in favor of single-origin nginx approach
- Self-signed cert approach was abandoned (browsers block it for API calls from HTTPS pages)
- Future: add Cloudflare free tier for SSL termination if HTTPS is needed

---

## Recommended execution order
1. Phase 1 — Stability and completeness
2. Phase 2 — Bug cleanup and product polish
3. Phase 3 — Nigeria-wide generalization
4. Phase 4 — Backend integration hardening
5. Phase 5 — AWS deployment

---

## Notes
- Abuja can remain the launch focus while city configuration is introduced.
- Deployment should happen only after the core flows are stable.
- Keep this file updated as implementation progresses.
