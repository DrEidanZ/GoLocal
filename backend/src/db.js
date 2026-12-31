
const { Pool } = require("pg");

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

pool.on("error", (error) => {
  console.error("Unexpected PostgreSQL pool error:", error);
});

const connectDB = async () => {
  try {
    await pool.query("SELECT 1");
    await pool.query(
      "ALTER TABLE restaurants ADD COLUMN IF NOT EXISTS price NUMERIC(10, 2)"
    );

    await pool.query(
      'ALTER TABLE users ADD COLUMN IF NOT EXISTS "isAdmin" BOOLEAN NOT NULL DEFAULT FALSE'
    );

    console.log("Neon PostgreSQL connected successfully.");
    console.log("Restaurant starting-price column verified.");
  } catch (error) {
    console.error(
      "Neon PostgreSQL connection failed:",
      error.message
    );

    await pool.end();
    process.exit(1);
  }
};

module.exports = {
  pool,
  connectDB,
};
