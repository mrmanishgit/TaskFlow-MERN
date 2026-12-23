# TaskFlow API
Run `npm ci`, copy `.env.example` to `.env`, set a strong JWT_SECRET and MONGO_URI, then `npm run dev`.
Requires Node.js compatible with the lockfile and a running MongoDB instance.
API: POST /api/auth/register and /api/auth/login; GET/POST /api/tasks; GET/PUT/DELETE /api/tasks/:id. Task routes require Authorization: Bearer <token>.
Existing tasks without an owner are not visible to users. Use a fresh database for the demo.
