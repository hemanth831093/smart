# API Documentation

All API endpoints require authentication via JWT Bearer token in the `Authorization` header unless marked as public.

**Base URL:** `http://localhost:8080/api`

---

## Authentication (`/api/auth`)

### Register

```
POST /api/auth/register
```

**Body:**
```json
{
  "fullName": "John Doe",
  "email": "john@example.com",
  "password": "securePassword123"
}
```

**Response (201):**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIs...",
  "user": { "id": "...", "fullName": "John Doe", "email": "john@example.com" }
}
```

### Login

```
POST /api/auth/login
```

**Body:**
```json
{
  "email": "john@example.com",
  "password": "securePassword123"
}
```

**Response (200):**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIs...",
  "user": { "id": "...", "fullName": "John Doe", "email": "john@example.com" }
}
```

### Forgot Password

```
POST /api/auth/forgot-password
```

---

## Tasks (`/api/tasks`) — Authenticated

### List Tasks

```
GET /api/tasks?category=study&status=pending
```

### Search Tasks

```
GET /api/tasks/search?q=keyword
```

### Get Task

```
GET /api/tasks/:id
```

### Create Task

```
POST /api/tasks
```

**Body:**
```json
{
  "title": "Drink 8 glasses of water",
  "description": "Stay hydrated throughout the day",
  "category": "water",
  "priority": "high",
  "reminderDate": "2026-07-29",
  "reminderTime": "09:00",
  "proofRequired": true
}
```

### Update Task

```
PUT /api/tasks/:id
```

### Delete Task

```
DELETE /api/tasks/:id
```

### Complete Task

```
PATCH /api/tasks/:id/complete
```

---

## Verification (`/api/verification`) — Authenticated

### Upload Proof

```
POST /api/verification/upload
```

**Content-Type:** `multipart/form-data`

| Field | Type |
|---|---|
| `taskId` | string |
| `file` | JPG/JPEG/PNG (max 10MB) |

**Response:**
```json
{
  "verification": {
    "id": "...",
    "taskId": "...",
    "imageUrl": "https://...",
    "aiResponse": "The image clearly shows a person drinking water.",
    "confidence": 0.96,
    "verified": true,
    "createdAt": "2026-07-29T10:30:00"
  },
  "taskStatus": "completed",
  "message": "Task verified and marked as completed!"
}
```

### Get Verification History

```
GET /api/verification/:taskId
```

---

## Contacts (`/api/contacts`) — Authenticated

### List Contacts

```
GET /api/contacts
```

### Get Contact

```
GET /api/contacts/:id
```

### Create Contact

```
POST /api/contacts
```

**Body:**
```json
{
  "name": "Alice Johnson",
  "email": "alice@example.com",
  "relationship": "Friend"
}
```

### Update Contact

```
PUT /api/contacts/:id
```

### Delete Contact

```
DELETE /api/contacts/:id
```

---

## Dashboard (`/api/dashboard`) — Authenticated

### Full Dashboard

```
GET /api/dashboard
```

### Stats Only

```
GET /api/dashboard/stats
```

### Weekly Progress

```
GET /api/dashboard/weekly
```

### Monthly Progress

```
GET /api/dashboard/monthly
```

### Category Breakdown

```
GET /api/dashboard/categories
```

---

## Notifications (`/api/notifications`) — Authenticated

### List Notifications

```
GET /api/notifications
```

### Mark as Read

```
PATCH /api/notifications/:id/read
```

### Snooze

```
POST /api/notifications/:id/snooze
```
