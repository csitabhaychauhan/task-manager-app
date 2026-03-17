# Task Vault (Task Management App)

Production-ready full-stack app built with Next.js, API routes, MongoDB, JWT auth, secure cookies, and AES encryption for sensitive fields.

## Features

- User registration + login
- JWT-based authentication and authorization
- Access token stored in `HttpOnly` and `Secure` cookie
- Passwords hashed with `bcrypt`
- CRUD for tasks (title, description, status, created date)
- User-specific task access only
- Input validation + structured error codes
- Secure cookie settings (`SameSite=Lax`, `Secure` in production)
- AES encryption for task `description`
- Pagination, status filtering, title search
- Protected frontend route (`/dashboard`)
- Clear UI with task list and controls

## Setup

1. Clone repository

```bash
git clone <repo-url>
cd task-manager-app
```

2. Install dependencies

```bash
npm install
```

3. Add env vars in `.env.local`

```env
MONGODB_URI=<your_mongo_uri>
MONGODB_DB=taskvault
JWT_SECRET=<jwt-secret>
AES_SECRET=<aes-secret>
```

4. Run locally

```bash
npm run dev
```

5. Open `http://localhost:3000`

## API Endpoints

### Auth
- `POST /api/auth/register` (name, email, password)
- `POST /api/auth/login` (email, password)
- `POST /api/auth/logout`
- `GET /api/auth/me`

### Tasks
- `GET /api/tasks` (query: page, limit, status, search)
- `POST /api/tasks` (title, description, status)
- `GET /api/tasks/:id`
- `PUT /api/tasks/:id` (title?, description?, status?)
- `DELETE /api/tasks/:id`

## Client routes
- `/` login
- `/register` registration
- `/dashboard` protected task management

## Security
- Passwords hashed using `bcrypt`
- JWT stored in secure `HttpOnly` cookie
- AES-256 encrypted `description` field in DB
- Authorization checks for task endpoints
- Middleware redirects unauthenticated users from dashboard

## Deployment
- Tested with Vercel / Railway / Render.
- Set same environment variables in your cloud deployment.
- Add `MONGODB_URI`, `JWT_SECRET`, `AES_SECRET` in deployment dashboard.

## Notes
- The implementation avoids client-side token storage and uses backend cookie verification.
- Validation returns correct HTTP status codes (422, 401, 403, 404, 500).

## Run tests and lint

```bash
npm run lint
npm run build
```



