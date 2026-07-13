# TechCapital

Full-stack mobile shop website for TechCapital, G-11 Markaz, Islamabad.

## Stack

- Next.js and Tailwind CSS frontend
- Express and MongoDB/Mongoose API
- JWT authentication in HTTP-only cookies
- Customer cart with WhatsApp enquiry handoff

There is intentionally no chat, messaging, or comments system.

## Setup

1. Install all dependencies:

   ```bash
   npm run install:all
   ```

2. Copy `backend/.env.example` to `backend/.env` and set `MONGODB_URI`, `JWT_SECRET`, `ADMIN_PHONE`, and `ADMIN_PASSWORD`.

3. Copy `frontend/.env.example` to `frontend/.env.local` and set the shop WhatsApp number in international format without `+`.

4. Start the API and frontend in separate terminals:

   ```bash
   npm run dev:api
   npm run dev:web
   ```

5. Add the eight starter mobiles once. The command is safe to run again:

   ```bash
   npm run seed
   ```

6. Open `http://localhost:3001`.

The API runs on `http://localhost:5001` by default. Browser requests use the frontend's `/api` proxy, so the app works from both `localhost:3001` and the configured LAN address without CORS or cookie issues. At startup, the API creates or updates the single admin account from the backend environment variables.

## Main routes

- `/`, `/mobiles`, `/mobiles/:id`, `/about`, `/contact`
- `/login`, `/register`, `/cart`
- `/admin/login`, `/admin`, `/admin/mobiles/new`, `/admin/mobiles/:id/edit`
