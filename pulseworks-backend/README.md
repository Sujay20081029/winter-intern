# PulseWorks backend

Express API backed by MongoDB and Mongoose.

## Run

1. Copy `.env.example` to `.env` and set `MONGODB_URI` and `ALLOWED_ORIGINS` for your environment.
2. Run `npm install`, then `npm run dev` for development or `npm start` for production.

`ALLOWED_ORIGINS` is a comma-separated exact-origin allow-list. It defaults to the Vite development origin `http://localhost:5173`. Requests without an `Origin` header are allowed for non-browser clients.

## Endpoints

- `GET /api/health`
- `GET`, `POST /api/users`; `GET`, `PATCH`, `DELETE /api/users/:id`
- `GET`, `POST /api/tasks`; `GET`, `PATCH`, `DELETE /api/tasks/:id`

User fields: `name` (required), `email` (required, unique), and `age` (0-130).

Task fields: `title` (required), `description`, `status` (`todo`, `in_progress`, or `done`), `priority` (`low`, `medium`, or `high`), `dueDate`, and `assignedTo` (a user ObjectId or `null`).

Request bodies must be JSON objects. Only the documented writable fields are accepted; other properties are discarded. API errors use a JSON `{ "error": "..." }` response.
