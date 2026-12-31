# GoLocal

GoLocal is a mobile-first React + Vite frontend with an Express backend and Neon PostgreSQL database.

## Setup

1. Install frontend dependencies from `frontend` with `pnpm install`.
2. Install backend dependencies from `backend` with `pnpm install`.
3. Copy `backend/.env.example` to `backend/.env` if you do not already have a local environment file.
4. Keep your existing Neon `DATABASE_URL` and private keys in `backend/.env`.
5. Start the backend from `backend` with `pnpm dev` (or `pnpm start`).
6. Start the frontend from `frontend` with `pnpm dev`.

The frontend automatically uses the current device hostname with port `5000` for local-network development. If your backend is hosted separately, set `VITE_API_BASE_URL` in `frontend/.env` to its base URL and restart Vite.

## GoLocal AI setup

Add your Gemini API key to `backend/.env`:

```env
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-3.8-flash
```

GoLocal AI automatically retries temporary Gemini server errors. An alternate model can be enabled by setting `GEMINI_FALLBACK_MODEL` (for example, `gemini-3.5-flash-lite`), but it is disabled by default to avoid unexpected additional API usage. Check the model's current quota and pricing before enabling it. Usage limits and availability depend on Google's current account, model, and API policies.

Create a Gemini API key in [Google AI Studio](https://aistudio.google.com/app/apikey). Keep the key in the backend only. Never place it in frontend code or commit it to Git.

GoLocal AI converts a natural-language request into search filters, then retrieves matching records from the GoLocal database. It does not create restaurant listings or invent menu items and prices. The AI endpoint requires a valid signed-in GoLocal account. If a request asks for nearby places, the app uses the map's current device location when location permission has been granted; otherwise it explains that location is needed for distance sorting.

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
- Set a unique private `JWT_SECRET` in `backend/.env` before exposing the backend publicly. Changing it invalidates existing login tokens, so users will need to sign in again.
- Order status progression is currently a demo simulation; in-memory timers reset if the backend restarts.
