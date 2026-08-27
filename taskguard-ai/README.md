# TaskGuard AI

AI-Powered Smart Accountability Reminder — a full-stack web application that helps users stay accountable for their daily tasks with AI-powered proof verification, smart reminders, and trusted contact notifications.

## Features

- **AI Image Verification** — Upload proof-of-completion images; Google Gemini API verifies the task was done
- **Task Management** — Full CRUD for tasks with categories (Medicine, Water, Study, Workout, Office, Personal), priority levels, and scheduling
- **Smart Reminders** — Automatic browser notifications when tasks are due; marks tasks as missed after 1 hour
- **Trusted Contacts** — Add contacts who receive email notifications when you miss a task
- **Dashboard & Analytics** — Charts for task status, weekly/monthly trends, category breakdown, streak tracking
- **Authentication** — JWT-based auth with login, register, and password reset
- **Dark Mode** — Full theme support with light/dark toggle
- **Responsive** — Desktop, tablet, and mobile layouts

## Tech Stack

### Frontend
- **React 19** with TypeScript
- **Vite 8** — Build tool
- **React Router v7** — Client-side routing with lazy loading
- **Chart.js** + **react-chartjs-2** — Analytics charts
- **Axios** — HTTP client
- **Tailwind CSS 4** — Utility-first styling
- **Lucide React** — Icons
- **React Hot Toast** — Notifications

### Backend
- **Java 21** with **Spring Boot 3.4**
- **Spring Security** — JWT authentication
- **Spring Data JPA** — Database access
- **Spring Mail** — Email notifications
- **PostgreSQL** — Database
- **Google Gemini API** — AI image verification
- **Supabase Storage** — Image hosting with signed URLs

### Infrastructure
- **Database** — Supabase PostgreSQL
- **Storage** — Supabase Storage
- **Frontend Hosting** — Vercel
- **Backend Hosting** — Render

## Project Structure

```
taskguard-ai/
├── backend/
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/com/taskguard/
│   │   │   │   ├── config/          # Security, CORS, Gemini, JWT config
│   │   │   │   ├── controller/      # REST controllers
│   │   │   │   ├── dto/             # Data transfer objects
│   │   │   │   ├── entity/          # JPA entities
│   │   │   │   ├── notification/    # Browser notification service
│   │   │   │   ├── repository/      # Spring Data repositories
│   │   │   │   ├── scheduler/       # Task reminder scheduler
│   │   │   │   ├── security/        # JWT filter and user details
│   │   │   │   ├── service/         # Business logic
│   │   │   │   └── util/            # Constants
│   │   │   └── resources/
│   │   │       ├── db/migration/    # Flyway SQL migrations
│   │   │       └── application.yml  # Configuration
│   │   └── test/                    # Unit & integration tests
│   └── pom.xml
├── frontend/
│   ├── src/
│   │   ├── components/              # Reusable UI components
│   │   ├── context/                 # React contexts (Auth, Theme, Notifications)
│   │   ├── hooks/                   # Custom React hooks
│   │   ├── pages/                   # Page components
│   │   ├── routes/                  # Route configuration
│   │   ├── services/                # API client services
│   │   ├── types/                   # TypeScript interfaces
│   │   ├── utils/                   # Utility functions
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── index.css
│   ├── index.html
│   ├── vite.config.ts
│   └── package.json
└── README.md
```

## Installation

### Prerequisites

- Java 21+
- Node.js 20+
- PostgreSQL 14+
- Maven (via wrapper)

### Clone & Setup

```bash
git clone https://github.com/yourusername/taskguard-ai.git
cd taskguard-ai
```

### Backend Setup

```bash
cd backend
cp .env.example .env
# Edit .env with your credentials
./mvnw clean install
./mvnw spring-boot:run
```

### Frontend Setup

```bash
cd frontend
cp .env.example .env
# Edit .env with your API URL
npm install
npm run dev
```

## Environment Variables

### Backend (`backend/.env`)

| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL JDBC URL |
| `DATABASE_USERNAME` | Database username |
| `DATABASE_PASSWORD` | Database password |
| `JWT_SECRET` | Base64-encoded 256+ bit secret |
| `SUPABASE_URL` | Supabase project URL |
| `SUPABASE_SERVICE_KEY` | Supabase service role key |
| `GEMINI_API_KEY` | Google Gemini API key |
| `MAIL_USERNAME` | SMTP email username |
| `MAIL_PASSWORD` | SMTP email password |

### Frontend (`frontend/.env`)

| Variable | Description |
|---|---|
| `VITE_API_URL` | Backend API URL (default: http://localhost:8080/api) |

## API Documentation

See [API.md](API.md) for full API reference.

## Database Schema

See [DATABASE.md](DATABASE.md) for full schema.

## Deployment

See [DEPLOYMENT.md](DEPLOYMENT.md) for deployment instructions.

## License

MIT License — see [LICENSE](LICENSE) for details.
