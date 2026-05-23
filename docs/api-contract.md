# CommuteNG API Contract

**Base URL:** `/api` (configured via `VITE_API_BASE_URL`, default `http://localhost:3001`)
**Auth:** Bearer JWT in `Authorization` header
**Content-Type:** `application/json` for all requests with body

---

## Error Format

All errors follow a consistent shape:

```json
{
  "error": "Human-readable error message",
  "code": "MACHINE_READABLE_CODE"
}
```

### Error Codes

| HTTP | Code | Meaning |
|------|------|---------|
| 400 | `BAD_REQUEST` | Malformed or invalid input |
| 401 | `UNAUTHORIZED` | Missing or expired token |
| 403 | `FORBIDDEN` | Valid token but insufficient permissions |
| 404 | `NOT_FOUND` | Resource does not exist |
| 422 | `VALIDATION_ERROR` | Semantic validation failed (e.g. duplicate email) |
| 429 | `RATE_LIMITED` | Too many requests |
| 500 | `INTERNAL_ERROR` | Server-side failure |

On 401, the frontend clears the JWT and redirects to `/login`.

---

## Pagination

List endpoints that return collections support cursor-based pagination via query params:

| Param | Type | Default | Description |
|-------|------|---------|-------------|
| `page` | number | `1` | Page number (1-indexed) |
| `pageSize` | number | `20` | Items per page (max 100) |

Paginated responses wrap items in:

```json
{
  "items": [...],
  "total": 42,
  "page": 1,
  "pageSize": 20
}
```

Endpoints that currently return bare arrays (e.g. `/api/rides/my-bookings`) should migrate to this format. Until they do, the frontend handles both shapes.

---

## Auth Endpoints

### POST /api/users/register

Register a new user account.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "min-8-chars",
  "displayName": "Jane Doe"
}
```

**Response (201):**
```json
{
  "token": "eyJ...",
  "user": { "uid": "abc", "email": "user@example.com", "displayName": "Jane Doe", ... }
}
```

**Errors:** 400 (missing fields), 422 (email taken), 500

---

### POST /api/users/login

Authenticate an existing user.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "min-8-chars"
}
```

**Response (200):**
```json
{
  "token": "eyJ...",
  "user": { "uid": "abc", "email": "user@example.com", "displayName": "Jane Doe", ... }
}
```

**Errors:** 400 (missing fields), 401 (invalid credentials), 500

---

## User / Profile Endpoints

### GET /api/users/me

Get the authenticated user's full profile.

**Auth:** Required

**Response (200):**
```json
{
  "user": {
    "uid": "abc",
    "email": "user@example.com",
    "displayName": "Jane Doe",
    "photoURL": null,
    "phoneNumber": "+2348012345678",
    "rating": 4.8,
    "createdAt": "2025-01-15T10:30:00Z",
    "updatedAt": "2025-06-01T12:00:00Z",
    "gender": "female",
    "dateOfBirth": "1995-03-20",
    "addresses": [...],
    "vehicle": { ... },
    "reviewCount": 12,
    "verificationStatus": "verified",
    "isVerified": true,
    "homeCityId": "abuja",
    "homeState": "fct"
  }
}
```

**Errors:** 401, 404, 500

---

### PATCH /api/users/me

Update the authenticated user's profile.

**Auth:** Required

**Request:** Partial user object with fields to update.
```json
{
  "displayName": "Jane D.",
  "gender": "female",
  "dateOfBirth": "1995-03-20"
}
```

**Response (200):** `GetProfileResponse` — same shape as GET /api/users/me

**Errors:** 400, 401, 422, 500

---

### POST /api/users

Create a user profile (onboarding step — called after initial registration).

**Auth:** Required

**Request:**
```json
{
  "email": "user@example.com",
  "displayName": "Jane Doe",
  "mobileNumber": "+2348012345678",
  "nin": "12345678901"
}
```

**Response (201):** `GetProfileResponse`

**Errors:** 400, 401, 422, 500

---

### GET /api/users/:uid

Get a user's public profile by ID.

**Auth:** Required

**Response (200):**
```json
{
  "user": { "uid": "abc", "email": "...", "displayName": "...", ... }
}
```

**Errors:** 401, 404, 500

---

### PATCH /api/users/me/phone

Update the authenticated user's phone number.

**Auth:** Required

**Request:**
```json
{
  "mobileNumber": "+2348012345678"
}
```

**Response (200):** `GetProfileResponse`

**Errors:** 400, 401, 422, 500

---

### PATCH /api/users/me/vehicle

Update the authenticated user's vehicle information.

**Auth:** Required

**Request:**
```json
{
  "make": "Toyota",
  "model": "Camry",
  "year": 2020,
  "plateNumber": "ABC-123XY",
  "color": "White",
  "seatsCapacity": 4
}
```

**Response (200):** `GetProfileResponse`

**Errors:** 400, 401, 422, 500

---

### PATCH /api/users/me/matching-preferences

Update ride-matching preferences.

**Auth:** Required

**Request:** Partial preferences object.
```json
{
  "maxDetourMeters": 2000,
  "preferredShift": "morning"
}
```

**Response (200):** Preferences object

**Errors:** 400, 401, 422, 500

---

### GET /api/users/me/matching-preferences

Get ride-matching preferences.

**Auth:** Required

**Response (200):**
```json
{
  "maxDetourMeters": 2000,
  "preferredShift": "morning"
}
```

**Errors:** 401, 500

---

### PATCH /api/users/me/addresses

Update saved addresses.

**Auth:** Required

**Request:**
```json
{
  "addresses": [
    { "id": "addr1", "label": "Home", "street": "12 Aso Drive", "lat": 9.0579, "lng": 7.4951 }
  ]
}
```

**Response (200):** `GetProfileResponse`

**Errors:** 400, 401, 422, 500

---

### GET /api/users/drivers/top-rated

Get top-rated drivers (for home page showcase).

**Auth:** Required

**Response (200):**
```json
[
  { "uid": "drv1", "displayName": "John", "rating": 4.9, ... }
]
```

**Errors:** 401, 500

---

## Commute Endpoints

### GET /api/commutes/my

Get commutes published by the authenticated user.

**Auth:** Required

**Response (200):**
```json
[
  {
    "id": "cmt1",
    "authorUid": "abc",
    "authorName": "Jane Doe",
    "startPoint": "12 Aso Drive, Maitama",
    "startPointLat": 9.0579,
    "startPointLng": 7.4951,
    "destination": "NAFDAC Headquarters, Wuse",
    "destinationLat": 9.0765,
    "destinationLng": 7.4986,
    "departureTime": "08:00 AM",
    "shift": "morning",
    "seatsAvailable": 3,
    "carYear": 2020,
    "carMake": "Toyota",
    "carModel": "Camry",
    "plateNumber": "ABC-123XY",
    "recurring": true,
    "daysOfWeek": ["Mon", "Tue", "Wed", "Thu", "Fri"],
    "createdAt": "2025-06-01T10:00:00Z",
    "updatedAt": "2025-06-01T10:00:00Z",
    "cityId": "abuja",
    "state": "fct"
  }
]
```

**Errors:** 401, 500

---

### GET /api/commutes/:commuteId

Get a single commute by ID.

**Auth:** Required

**Response (200):** `Commute` object

**Errors:** 401, 404, 500

---

### POST /api/commutes

Publish a new commute (driver offering a ride).

**Auth:** Required

**Request:**
```json
{
  "startPoint": "12 Aso Drive, Maitama",
  "startPointLat": 9.0579,
  "startPointLng": 7.4951,
  "destination": "NAFDAC Headquarters, Wuse",
  "destinationLat": 9.0765,
  "destinationLng": 7.4986,
  "departureTime": "08:00 AM",
  "shift": "morning",
  "seatsAvailable": 3,
  "carYear": 2020,
  "carMake": "Toyota",
  "carModel": "Camry",
  "plateNumber": "ABC-123XY",
  "recurring": true,
  "daysOfWeek": ["Mon", "Tue", "Wed", "Thu", "Fri"]
}
```

**Response (201):** `Commute` object

**Errors:** 400, 401, 422, 500

---

### PATCH /api/commutes/:commuteId

Update an existing commute.

**Auth:** Required

**Request:** Partial commute object.

**Response (200):** `Commute` object

**Errors:** 400, 401, 403 (not owner), 404, 422, 500

---

### GET /api/commutes/match

Search for matching commutes (geospatial corridor matching).

**Auth:** Required

**Query Params:**

| Param | Type | Required | Description |
|-------|------|----------|-------------|
| `pickupLat` | number | Yes | Pickup latitude |
| `pickupLng` | number | Yes | Pickup longitude |
| `dropoffLat` | number | Yes | Dropoff latitude |
| `dropoffLng` | number | Yes | Dropoff longitude |
| `desiredTime` | string | Yes | Desired arrival time (e.g. "08:00 AM") |
| `shift` | string | Yes | "morning" or "evening" |

**Response (200):**
```json
{
  "matches": [
    {
      "commute": { ... },
      "matchScore": 0.92,
      "seatsRemaining": 2,
      "totalDetourMeters": 450,
      "pickupDetourMeters": 200,
      "dropoffDetourMeters": 250,
      "timeDeltaMinutes": 5
    }
  ],
  "totalCount": 5
}
```

**Errors:** 400 (missing params), 401, 500

---

## Ride Endpoints

### GET /api/rides/my-bookings

Get the authenticated user's ride bookings (passenger view).

**Auth:** Required

**Response (200):**
```json
{
  "rides": [
    {
      "id": "ride1",
      "commuteId": "cmt1",
      "passengerId": "abc",
      "driverId": "drv1",
      "status": "pending",
      "matchScore": 0.92,
      "detourMeters": 450,
      "requestedAt": "2025-06-01T10:00:00Z",
      "respondedAt": null,
      "driverName": "John",
      "driverPhotoURL": null,
      "startPoint": "12 Aso Drive",
      "destination": "NAFDAC HQ",
      "departureTime": "08:00 AM",
      "carYear": 2020,
      "carMake": "Toyota",
      "carModel": "Camry",
      "plateNumber": "ABC-123XY"
    }
  ]
}
```

**Errors:** 401, 500

---

### GET /api/rides/my-requests

Get ride requests for the authenticated user as driver.

**Auth:** Required

**Response (200):**
```json
{
  "rides": [
    {
      "id": "ride1",
      "commuteId": "cmt1",
      "passengerId": "pas1",
      "driverId": "abc",
      "status": "pending",
      "matchScore": 0.92,
      "requestedAt": "2025-06-01T10:00:00Z",
      "passengerName": "Alice",
      "passengerPhotoURL": null,
      "startPoint": "12 Aso Drive",
      "destination": "NAFDAC HQ",
      "departureTime": "08:00 AM"
    }
  ]
}
```

**Errors:** 401, 500

---

### POST /api/rides

Request to book a ride on a commute.

**Auth:** Required

**Request:**
```json
{
  "commuteId": "cmt1",
  "pickupLat": 9.0579,
  "pickupLng": 7.4951,
  "dropoffLat": 9.0765,
  "dropoffLng": 7.4986
}
```

**Response (201):**
```json
{
  "ride": {
    "id": "ride1",
    "commuteId": "cmt1",
    "passengerId": "abc",
    "driverId": "drv1",
    "status": "pending",
    "requestedAt": "2025-06-01T10:00:00Z"
  }
}
```

**Errors:** 400, 401, 404 (commute not found), 422 (no seats), 500

---

### PATCH /api/rides/:rideId/:action

Accept, reject, cancel, or complete a ride.

**Auth:** Required

**Path Params:**

| Param | Description |
|-------|-------------|
| `rideId` | Ride ID |
| `action` | One of: `accept`, `reject`, `cancel`, `complete` |

**Request body:** `{}` (empty)

**Response (200):**
```json
{
  "ride": {
    "id": "ride1",
    "status": "accepted",
    "respondedAt": "2025-06-01T11:00:00Z",
    ...
  }
}
```

**Errors:** 400 (invalid action), 401, 403 (not participant), 404, 422 (invalid state transition), 500

---

## Notification Endpoints

### GET /api/notifications

Get all notifications for the authenticated user.

**Auth:** Required

**Response (200):**
```json
{
  "notifications": [
    {
      "id": "notif1",
      "type": "ride_request",
      "title": "New Ride Request",
      "body": "Alice wants to join your commute",
      "read": false,
      "rideId": "ride1",
      "createdAt": "2025-06-01T10:00:00Z"
    }
  ]
}
```

**Errors:** 401, 500

---

### GET /api/notifications/unread-count

Get count of unread notifications.

**Auth:** Required

**Response (200):**
```json
{
  "count": 3
}
```

**Errors:** 401, 500

---

### PATCH /api/notifications/:notificationId/read

Mark a single notification as read.

**Auth:** Required

**Request body:** `{}`

**Response (200): Empty

**Errors:** 401, 404, 500

---

### PATCH /api/notifications/read-all

Mark all notifications as read.

**Auth:** Required

**Request body:** `{}`

**Response (200): Empty

**Errors:** 401, 500

---

### DELETE /api/notifications/:notificationId

Delete a notification.

**Auth:** Required

**Response (200): Empty

**Errors:** 401, 404, 500

---

### GET /api/notifications/stream (SSE)

Server-Sent Events stream for real-time notifications.

**Auth:** Required (Bearer token in header)

**Response:** `text/event-stream`

**Event format:**
```
data: {"id":"notif1","type":"ride_request","title":"New Ride Request","body":"...","read":false,"rideId":"ride1","createdAt":"2025-06-01T10:00:00Z"}

```

**Errors:** 401 (connection refused), 500

---

## Chat Endpoints

### GET /api/chat/:rideId

Get chat messages for a ride.

**Auth:** Required

**Response (200):**
```json
{
  "messages": [
    {
      "id": "msg1",
      "rideId": "ride1",
      "senderUid": "abc",
      "senderName": "Jane",
      "body": "See you at 8!",
      "createdAt": "2025-06-01T10:00:00Z"
    }
  ]
}
```

**Errors:** 401, 403 (not a participant), 404, 500

---

### POST /api/chat/:rideId

Send a chat message for a ride.

**Auth:** Required

**Request:**
```json
{
  "message": "See you at 8!"
}
```

**Response (201):**
```json
{
  "message": {
    "id": "msg1",
    "rideId": "ride1",
    "senderUid": "abc",
    "senderName": "Jane",
    "body": "See you at 8!",
    "createdAt": "2025-06-01T10:00:00Z"
  }
}
```

**Errors:** 400, 401, 403, 404, 500

---

## Verification Endpoints

### GET /api/verification/status

Get the authenticated user's verification status.

**Auth:** Required

**Response (200):**
```json
{
  "isVerified": false
}
```

**Errors:** 401, 500

---

### POST /api/verification/submit

Submit identity verification documents.

**Auth:** Required

**Request:** (multipart form data or JSON — TBD by backend)

**Response (200):**
```json
{
  "isVerified": false
}
```

**Errors:** 400, 401, 422, 500

---

## Geocoding Endpoint

### GET /api/geocode

Geocode an address string to coordinates.

**Auth:** Required

**Query Params:**

| Param | Type | Required | Description |
|-------|------|----------|-------------|
| `q` | string | Yes | Address query string |

**Response (200):**
```json
{
  "results": [
    {
      "displayName": "12 Aso Drive, Maitama, Abuja, Nigeria",
      "lat": 9.0579,
      "lng": 7.4951
    }
  ]
}
```

**Errors:** 400 (missing q), 401, 500
