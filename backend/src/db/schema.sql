
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT NOT NULL DEFAULT '',
  "profileImage" TEXT NOT NULL DEFAULT '',
  "passwordHash" TEXT NOT NULL,
  "isAdmin" BOOLEAN NOT NULL DEFAULT FALSE,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS restaurants (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT 'Food',
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  logo TEXT NOT NULL DEFAULT '',
  price NUMERIC(10, 2),
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  "userId" TEXT NOT NULL,
  "restaurantId" TEXT NOT NULL,
  "restaurantName" TEXT NOT NULL,
  items JSONB NOT NULL,
  total NUMERIC NOT NULL,
  status TEXT NOT NULL DEFAULT 'Placed'
    CHECK (status IN ('Placed', 'Preparing', 'On the way', 'Delivered')),
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_orders_userId
ON orders ("userId");

CREATE INDEX IF NOT EXISTS idx_orders_createdAt
ON orders ("createdAt" DESC);

CREATE INDEX IF NOT EXISTS idx_restaurants_createdAt
ON restaurants ("createdAt" DESC);

-- Safe upgrade for existing Neon databases.
ALTER TABLE restaurants ADD COLUMN IF NOT EXISTS price NUMERIC(10, 2);
ALTER TABLE users ADD COLUMN IF NOT EXISTS "isAdmin" BOOLEAN NOT NULL DEFAULT FALSE;
