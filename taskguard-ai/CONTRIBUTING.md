# Contributing to TaskGuard AI

## Getting Started

1. Fork the repository
2. Clone your fork: `git clone https://github.com/yourusername/taskguard-ai.git`
3. Create a feature branch: `git checkout -b feature/my-feature`

## Development

### Backend

```bash
cd backend
cp .env.example .env
./mvnw spring-boot:run
```

### Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

## Code Standards

- Java: Follow Spring Boot conventions, use Lombok, write unit tests
- TypeScript: Use strict types, follow existing patterns, run `npx tsc -b`
- Commits: Use descriptive commit messages

## Pull Requests

1. Ensure all tests pass: `./mvnw verify` and `npm run build`
2. Update documentation if needed
3. Create a PR against the `main` branch
4. Wait for review
