# Paint by Shalom — Backend API

Node/Express + MongoDB + JWT auth for the mobile app. Real accounts,
hashed passwords (bcrypt), role-based access (`customer` / `admin`).

## Endpoints

| Method | Path              | Auth       | Purpose                          |
|--------|-------------------|------------|-----------------------------------|
| POST   | `/api/auth/signup`| Public     | Customer self-signup only        |
| POST   | `/api/auth/login` | Public     | Login for customer or admin      |
| GET    | `/api/auth/me`    | Bearer JWT | Restore session on app launch    |
| GET    | `/health`         | Public     | Uptime check                     |

Admin accounts are **never** created through a public route — only via
`scripts/createAdmin.js`, run from your own machine/server with a secret
only you know.

## 1. Run it locally

```bash
cd paint-by-shalom-backend
npm install
cp .env.example .env
```

Edit `.env`:
- `MONGODB_URI` — get a free cluster at https://www.mongodb.com/cloud/atlas (or run MongoDB locally)
- `JWT_SECRET` — generate one: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`
- `ADMIN_SETUP_SECRET` — any long random string, kept private

```bash
npm run dev
# → Paint by Shalom API listening on port 4000
```

Create your first admin:

```bash
npm run create-admin -- "Shalom Admin" "admin@paintbyshalom.in" "StrongPass123" "<your ADMIN_SETUP_SECRET>"
```

## 2. Deploy it for free (so the app works off your Wi-Fi)

**Render.com** (easiest, free tier):
1. Push this `paint-by-shalom-backend` folder to its own GitHub repo.
2. On Render: New → Web Service → connect the repo.
3. Build command: `npm install` · Start command: `npm start`.
4. Add the same environment variables from `.env` in Render's dashboard (never commit `.env` itself).
5. Render gives you a URL like `https://paint-by-shalom-api.onrender.com` — that's your production API base URL.

**MongoDB Atlas** (free 512MB cluster) is the easiest matching database — create a cluster, add a database user, allow access from anywhere (0.0.0.0/0) or Render's IPs, and copy the connection string into `MONGODB_URI`.

## 3. Point the app at it

In the React Native project, open `src/config.js` and set:

```js
export const API_BASE_URL = 'https://paint-by-shalom-api.onrender.com';
```

That's the only change needed — `AuthContext.js` now calls this API for
real signup/login instead of the on-device mock.
