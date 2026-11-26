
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

    console.log("Neon PostgreSQL connected successfully.");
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
