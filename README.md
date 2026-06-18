# Userbase &mdash; User Management System with Authentication

A small full-stack app for user signup, login, and profile retrieval, built with a JWT-authenticated REST API and a SQLite database.

## Tech stack

| Layer        | Choice                                  |
|--------------|------------------------------------------|
| Runtime      | Node.js (v22.5+, see note below)         |
| Server       | Express                                  |
| Database     | SQLite (via Node's built-in `node:sqlite` module) |
| Auth         | JSON Web Tokens (`jsonwebtoken`)         |
| Password hashing | `bcryptjs`                           |
| Frontend     | Vanilla HTML/CSS/JS (no framework, no build step) |

SQLite was chosen over a client-server database so the project runs with zero external setup. It uses Node's **built-in** `node:sqlite` module rather than a third-party package like `better-sqlite3` — this avoids any native compilation step (no Visual Studio Build Tools / C++ toolchain needed on Windows, no `node-gyp` failures), since the module ships inside Node.js itself. It requires **Node.js 22.5.0 or newer** (no extra flag needed on 22.13.0+ / 23.4.0+). Check your version with `node -v`; if it's older, install the current LTS from nodejs.org.

## Project structure

```
user-management-app/
├── server.js                  # App entrypoint
├── config/db.js               # SQLite connection + schema init
├── middleware/
│   ├── auth.js                # JWT verification middleware
│   └── errorHandler.js        # Centralized error responses
├── controllers/
│   ├── auth.controller.js     # Signup / login logic
│   └── user.controller.js     # Profile fetch logic
├── routes/
│   ├── auth.routes.js
│   └── user.routes.js
├── utils/validators.js        # Input validation rules
└── public/                    # Static frontend (signup, login, profile pages)
```

## Setup and run instructions

**Prerequisites:** Node.js 18+ and npm.

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```
   Open `.env` and replace `JWT_SECRET` with a long random string (used to sign auth tokens).

3. **Start the server**
   ```bash
   npm start
   ```
   For auto-restart on file changes during development:
   ```bash
   npm run dev
   ```

4. **Open the app**
   Visit `http://localhost:3000` in your browser. The SQLite database file (`database.sqlite`) is created automatically on first run &mdash; no manual database setup needed.

## API reference

All responses are JSON in the shape `{ success, message, ...data }`.

### `POST /api/auth/signup`
Creates a new user.

```json
// Request body
{ "name": "Jane Doe", "email": "jane@example.com", "password": "secret123" }
```
- `name`: required, at least 2 characters
- `email`: required, must be a valid email format, must be unique
- `password`: required, at least 8 characters, must contain at least one letter and one number

Returns `201` with `{ token, user }` on success, `400` on validation failure, `409` if the email is already registered.

### `POST /api/auth/login`
Authenticates an existing user.

```json
{ "email": "jane@example.com", "password": "secret123" }
```
Returns `200` with `{ token, user }` on success, `400` on validation failure, `401` on incorrect credentials.

### `GET /api/users/profile`
Returns the logged-in user's profile. Requires header:
```
Authorization: Bearer <token>
```
Returns `200` with `{ user: { id, name, email, created_at } }`, or `401` if the token is missing/invalid/expired.

## Assumptions made during development

- A single `users` table is sufficient for this exercise &mdash; no roles, email verification, or password reset flow, since these weren't in the listed requirements.
- JWTs are stored in the browser's `localStorage` on the frontend for simplicity. For a production app, an httpOnly cookie would be more secure against XSS.
- Password rules (8+ characters, letter + number) and "fetch profile" being read-only (no separate update-profile endpoint) were reasonable defaults given the brief didn't specify exact rules.
- SQLite (via Node's built-in `node:sqlite`) is used in place of a hosted database (e.g. Postgres/MySQL) to keep "setup and run" friction-free for evaluation, and specifically avoids native-module build issues that third-party SQLite drivers can hit on Windows. Swapping it for a different database would mainly mean replacing `config/db.js`.

## Note on AI-assisted development

*(This section is a starting draft &mdash; personalize it with your own experience before submitting, since the evaluator is asking specifically about your process.)*

I used Claude to scaffold the project structure, generate the Express routes/controllers/middleware, and write the validation and error-handling logic, then reviewed and adjusted the generated code (e.g. checking the SQL queries were parameterized, confirming the JWT middleware rejected malformed tokens correctly, and verifying the password hashing flow). This sped up boilerplate-heavy parts (route wiring, repetitive CRUD-style code, the frontend HTML/CSS) considerably, letting me focus more time on getting the validation rules, error responses, and security details (password hashing, parameterized queries, consistent auth error messages) right. The main challenge was deciding on sensible scope boundaries given the loose spec &mdash; e.g. how strict password validation should be, and whether to add a database server dependency versus keeping setup simple with SQLite.
