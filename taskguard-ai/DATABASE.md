# Database Schema

## Overview

PostgreSQL database hosted on Supabase. Schema managed via Flyway migrations.

---

## Tables

### `users`

| Column | Type | Constraints |
|---|---|---|
| `id` | VARCHAR(255) | PK, UUID |
| `full_name` | VARCHAR(255) | NOT NULL |
| `email` | VARCHAR(255) | NOT NULL, UNIQUE |
| `phone` | VARCHAR(255) | |
| `password_hash` | VARCHAR(255) | NOT NULL |
| `profile_image` | VARCHAR(255) | |
| `created_at` | TIMESTAMP | NOT NULL, DEFAULT NOW() |
| `updated_at` | TIMESTAMP | NOT NULL, DEFAULT NOW() |

### `tasks`

| Column | Type | Constraints |
|---|---|---|
| `id` | VARCHAR(255) | PK, UUID |
| `user_id` | VARCHAR(255) | NOT NULL, FK → users(id) ON DELETE CASCADE |
| `title` | VARCHAR(255) | NOT NULL |
| `description` | TEXT | |
| `category` | VARCHAR(255) | NOT NULL |
| `priority` | VARCHAR(255) | NOT NULL |
| `reminder_date` | DATE | |
| `reminder_time` | TIME | |
| `status` | VARCHAR(255) | NOT NULL, DEFAULT 'pending' |
| `proof_required` | BOOLEAN | NOT NULL, DEFAULT FALSE |
| `created_at` | TIMESTAMP | NOT NULL, DEFAULT NOW() |
| `updated_at` | TIMESTAMP | NOT NULL, DEFAULT NOW() |

**Indexes:**
- `idx_tasks_user_id` ON `tasks(user_id)`
- `idx_tasks_status` ON `tasks(status)`
- `idx_tasks_reminder_date` ON `tasks(reminder_date)`
- `idx_tasks_category` ON `tasks(category)`

### `notifications`

| Column | Type | Constraints |
|---|---|---|
| `id` | VARCHAR(255) | PK, UUID |
| `user_id` | VARCHAR(255) | NOT NULL, FK → users(id) ON DELETE CASCADE |
| `task_id` | VARCHAR(255) | FK → tasks(id) ON DELETE SET NULL |
| `title` | VARCHAR(255) | NOT NULL |
| `message` | TEXT | |
| `type` | VARCHAR(50) | NOT NULL (reminder, snooze, missed) |
| `status` | VARCHAR(50) | NOT NULL (pending, delivered, read) |
| `scheduled_at` | TIMESTAMP | |
| `delivered_at` | TIMESTAMP | |
| `read_at` | TIMESTAMP | |
| `created_at` | TIMESTAMP | NOT NULL, DEFAULT NOW() |

### `ai_verifications`

| Column | Type | Constraints |
|---|---|---|
| `id` | VARCHAR(255) | PK, UUID |
| `task_id` | VARCHAR(255) | NOT NULL, FK → tasks(id) ON DELETE CASCADE |
| `image_url` | TEXT | NOT NULL |
| `ai_response` | TEXT | |
| `confidence` | DOUBLE PRECISION | |
| `verified` | BOOLEAN | NOT NULL, DEFAULT FALSE |
| `created_at` | TIMESTAMP | NOT NULL, DEFAULT NOW() |

**Indexes:**
- `idx_ai_verifications_task_id` ON `ai_verifications(task_id)`
- `idx_ai_verifications_created_at` ON `ai_verifications(created_at DESC)`

### `trusted_contacts`

| Column | Type | Constraints |
|---|---|---|
| `id` | VARCHAR(255) | PK, UUID |
| `user_id` | VARCHAR(255) | NOT NULL, FK → users(id) ON DELETE CASCADE |
| `full_name` | VARCHAR(255) | NOT NULL |
| `email` | VARCHAR(255) | NOT NULL |
| `relationship` | VARCHAR(100) | NOT NULL |
| `created_at` | TIMESTAMP | NOT NULL, DEFAULT NOW() |

**Constraints:**
- `uk_user_email` UNIQUE(user_id, email)

**Indexes:**
- `idx_trusted_contacts_user_id` ON `trusted_contacts(user_id)`

---

## Entity Relationships

```
users ──┐
         ├── tasks (1:N) ──┐
         │                  ├── ai_verifications (1:N)
         │                  └── notifications (1:N)
         └── trusted_contacts (1:N)
```

## Migrations

Managed via Flyway in `backend/src/main/resources/db/migration/`:

| File | Description |
|---|---|
| `V1__create_ai_verifications.sql` | Creates `ai_verifications` table |
| `V2__create_trusted_contacts.sql` | Creates `trusted_contacts` table with unique constraint |
