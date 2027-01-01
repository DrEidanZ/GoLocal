# GoLocal

GoLocal is a mobile-first React + Vite frontend with an Express backend and Neon PostgreSQL database.

## Setup

You need [Node.js](https://nodejs.org) 22 or newer and pnpm (`npm install -g pnpm`).

1. Install frontend dependencies from `frontend` with `pnpm install`.
2. Install backend dependencies from `backend` with `pnpm install`.
3. If you do not already have one, create a file named `.env` in `backend` with these lines:

   ```env
   DATABASE_URL=your_neon_connection_string
   JWT_SECRET=your_long_random_value
   GEMINI_API_KEY=your_gemini_api_key
   ```

4. Replace the placeholder values:
   - `DATABASE_URL`: the connection string from your [Neon](https://neon.com) project.
   - `JWT_SECRET`: a long random value. Generate one with `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`.
   - `GEMINI_API_KEY`: optional, see [GoLocal AI setup](#golocal-ai-setup). Remove the line if you do not have a key.
5. For a new database, open the Neon SQL editor and run everything in these two files, in this order. Skip this if your database already has the GoLocal tables.
   1. `backend/src/db/schema.sql` creates the tables.
   2. `backend/src/db/places.sql` adds the sample places in Cebu City.
6. Start the backend from `backend` with `pnpm dev` (or `pnpm start`).
7. In a second terminal, start the frontend from `frontend` with `pnpm dev`.
8. Open http://localhost:5173 and create an account. To add or edit places, [make yourself an admin](#admin-access).

The frontend automatically uses the current device hostname with port `5000` for local-network development. If your backend is hosted separately, set `VITE_API_BASE_URL` in `frontend/.env` to its base URL and restart Vite.

## GoLocal AI setup

GoLocal AI is a chat assistant that recommends places from the GoLocal database and explains how to use the app. It runs on the free tier of the Google Gemini API. Create a key in [Google AI Studio](https://aistudio.google.com/app/apikey) and add it to `backend/.env`:

```env
GEMINI_API_KEY=your_gemini_api_key
```

Keep the key in the backend only. Never place it in frontend code or commit it to Git.

- **Model:** chat uses `gemini-3.5-flash-lite`. Set `GEMINI_CHAT_MODEL` to use another one, and check on the [pricing page](https://ai.google.dev/gemini-api/docs/pricing) that it has a free tier.
- **Cost:** a key from a Google project without billing stays on the free tier. If billing is enabled on the project, usage is charged.
- **Privacy:** Google may use free-tier content to improve its products. The backend sends the chat messages, the place list and, when location is on, rounded distances. It does not send the user's name, email, orders or exact location.
- **Limits:** each user can send 10 messages a minute. When Gemini is unavailable or out of quota, the assistant falls back to a keyword search of the database.

The older `/api/assistant/search` endpoint still works and uses `GEMINI_MODEL` (default `gemini-3.8-flash`), but the app no longer calls it.

## Admin access

Only admin accounts can see the Admin Panel or add, edit, and delete restaurants. New accounts are never admins. The backend adds the `isAdmin` column when it starts; after that, run this in the Neon SQL editor to make an account an admin:

```sql
UPDATE users SET "isAdmin" = TRUE WHERE email = 'you@example.com';
```

Reload the app afterwards to see the Admin Panel.

## Restaurant starting prices

The backend adds the nullable `price` column to an existing Neon `restaurants` table when it starts. In the admin page, enter an optional **Starting Price** for each restaurant. This is a restaurant-level estimate used for budget filtering, not an exact menu-item price. Restaurants without a saved starting price will not appear in AI results when a budget filter is applied.

## Notes

- Do not share `backend/.env` or upload it to source control.
- The backend does not start without a `JWT_SECRET` in `backend/.env`. Keep it private and unique. Changing it invalidates existing login tokens, so users will need to sign in again.
- Food orders, hotel bookings, package deliveries and rides are a demo and are not sent to the places. Places without a saved price use a sample price. Order status progression is a simulation; in-memory timers reset if the backend restarts.
