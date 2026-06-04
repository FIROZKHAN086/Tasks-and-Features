# Task Distribution Web Application

A production-style MERN machine-test project with a Next.js admin dashboard, Express TypeScript API, MongoDB Atlas, JWT HttpOnly cookie auth, agent management, file upload, and fair task distribution.

## Tech Stack

- Frontend: Next.js App Router, TypeScript, Tailwind CSS, Framer Motion, shadcn-style primitives, lucide-react, sonner.
- Backend: Node.js, Express, TypeScript, MongoDB Atlas, Mongoose.
- Auth: JWT stored in a secure HttpOnly cookie.
- Upload parsing: `xlsx` handles `.csv`, `.xlsx`, and `.xls`.

## Setup

Install dependencies from the project root:

```bash
npm install
```

Update `backend/.env` with your real MongoDB Atlas URI:

```env
MONGO_URI=mongodb+srv://your_user:your_password@your_cluster.mongodb.net/task-distribution
JWT_SECRET=replace_with_a_real_long_random_secret
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=Admin@12345
```

The backend automatically creates the first admin from `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` when the server starts and no admin exists with that email.

Run both apps:

```bash
npm run dev --workspace backend
npm run dev --workspace frontend
```

Open:

```txt
http://localhost:3000
```

Default admin credentials from `.env`:

```txt
Email: admin@example.com
Password: Admin@12345
```

## API Routes

```txt
POST   /api/auth/login
POST   /api/auth/logout
GET    /api/auth/me

GET    /api/agents
POST   /api/agents
GET    /api/agents/:id/tasks
DELETE /api/agents/:id

GET    /api/tasks
POST   /api/tasks
PATCH  /api/tasks/:id/assign
DELETE /api/tasks/:id

POST   /api/uploads/distribute
GET    /api/distributions/latest
```

## Upload Format

Accepted extensions:

```txt
.csv, .xlsx, .xls
```

Required columns:

```txt
FirstName, Phone, Notes
```

Distribution requires exactly 5 active agents. If `N` rows are uploaded, every agent receives `Math.floor(N / 5)` tasks, and the remainder is assigned sequentially from the first created agent onward.

Admins can reassign existing tasks to any active agent, delete individual tasks, and soft-delete agents. If an agent owns tasks, those tasks must be reassigned to another active agent during deletion.

Admins can also send manual tasks without uploading a file. A manual task can be sent to one selected agent or duplicated once for every active agent. Manual tasks appear in the same dashboard columns as uploaded tasks.

## Checks

```bash
npm run typecheck --workspace backend
npm run typecheck --workspace frontend
npm run build --workspace backend
npm run build --workspace frontend
```
