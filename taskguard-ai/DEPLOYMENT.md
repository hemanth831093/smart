# Deployment Guide

## Architecture

```
Vercel (Frontend)  ──── HTTPS ────►  Render (Backend)  ────►  Supabase (PostgreSQL + Storage)
                                          │
                                          ├──► Google Gemini API
                                          └──► SMTP Email Provider
```

---

## Prerequisites

- GitHub account
- [Vercel](https://vercel.com) account
- [Render](https://render.com) account
- [Supabase](https://supabase.com) project
- [Google Gemini](https://ai.google.dev) API key

---

## 1. Supabase Setup

1. Create a new Supabase project
2. Go to **Project Settings → Database** and copy the connection string
3. Go to **SQL Editor** and run the migration files from `backend/src/main/resources/db/migration/`
4. Go to **Storage** and create a bucket named `taskguard-verification`
5. Make the bucket private (not public)
6. Go to **Storage → Policies** and add a policy for service-role access
7. Go to **Project Settings → API** and copy your `Project URL` and `service_role key`

## 2. Google Gemini API

1. Go to [Google AI Studio](https://aistudio.google.com/apikey)
2. Create an API key
3. This key will be used server-side only (never exposed to the frontend)

## 3. Backend (Render)

1. Push your code to GitHub
2. In Render Dashboard, click **New + → Web Service**
3. Connect your GitHub repository
4. Configure:
   - **Name:** `taskguard-ai-backend`
   - **Runtime:** Java 21
   - **Build Command:** `./mvnw clean package -DskipTests`
   - **Start Command:** `java -jar target/taskguard-ai-1.0.0.jar`
   - **Plan:** Starter (or higher)

5. Add Environment Variables:

| Variable | Value |
|---|---|
| `DATABASE_URL` | `jdbc:postgresql://[host]:[port]/[db]?sslmode=require` |
| `DATABASE_USERNAME` | Supabase database username |
| `DATABASE_PASSWORD` | Supabase database password |
| `JWT_SECRET` | Base64-encoded 256+ bit random string |
| `SUPABASE_URL` | `https://[project].supabase.co` |
| `SUPABASE_SERVICE_KEY` | Supabase service_role key |
| `GEMINI_API_KEY` | Google Gemini API key |
| `MAIL_USERNAME` | SMTP email address |
| `MAIL_PASSWORD` | SMTP app password |
| `SPRING_PROFILES_ACTIVE` | `prod` |

6. Deploy

## 4. Frontend (Vercel)

1. In Vercel Dashboard, click **Add New → Project**
2. Connect your GitHub repository
3. Configure:
   - **Framework Preset:** Vite
   - **Root Directory:** `frontend`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`

4. Add Environment Variables:

| Variable | Value |
|---|---|
| `VITE_API_URL` | `https://[your-render-app].onrender.com/api` |

5. Deploy

## 5. Post-Deployment

### CORS Configuration

Update `CorsConfig.java` with your Vercel frontend URL:

```java
config.setAllowedOrigins(List.of(
    "https://taskguard-ai.vercel.app"
));
```

### Enable HTTPS

- Vercel provides HTTPS automatically
- Render provides HTTPS on all free/pro plans

### Verify Deployment

1. Visit your Vercel URL
2. Register a new account
3. Create a task
4. Test AI verification
5. Check that scheduled reminders work

## Troubleshooting

| Issue | Solution |
|---|---|
| Backend 503 | Check Render logs for startup errors |
| Database connection failed | Verify DATABASE_URL sslmode=require |
| Gemini API 403 | Check GEMINI_API_KEY is set and valid |
| CORS errors | Verify VITE_API_URL matches allowed origins |
| Emails not sending | Enable "Allow less secure apps" or use app password |
| Upload fails | Verify Supabase Storage bucket exists and is accessible |
