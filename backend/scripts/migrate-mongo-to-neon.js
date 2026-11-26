
require("dotenv").config();

const mongoose = require("mongoose");
const { Pool } = require("pg");

const User = require("../src/models/User");
const Restaurant = require("../src/models/Restaurant");
const Order = require("../src/models/Order");

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false,
  },
});

async function migrateDatabase() {
  let client;

  try {
    if (!process.env.MONGO_URI || !process.env.DATABASE_URL) {
      throw new Error("MONGO_URI or DATABASE_URL is missing from .env");
    }

    console.log("Connecting to MongoDB...");
    await mongoose.connect(process.env.MONGO_URI);

    console.log("Connecting to Neon...");
    client = await pool.connect();

    const users = await User.find().lean();
    const restaurants = await Restaurant.find().lean();
    const orders = await Order.find().lean();

    const sourceCounts = {
      users: users.length,
      restaurants: restaurants.length,
      orders: orders.length,
    };

    console.log("\n--- MongoDB Source Records ---");
    console.log(sourceCounts);

    const targetResult = await client.query(`
      SELECT
        (SELECT COUNT(*) FROM users)::int AS users,
        (SELECT COUNT(*) FROM restaurants)::int AS restaurants,
        (SELECT COUNT(*) FROM orders)::int AS orders
    `);

    const targetCounts = targetResult.rows[0];

    console.log("\n--- Existing Neon Records ---");
    console.log(targetCounts);

    if (
      targetCounts.users !== 0 ||
      targetCounts.restaurants !== 0 ||
      targetCounts.orders !== 0
    ) {
      throw new Error(
        "Migration stopped: Neon tables are not empty. No records were changed."
      );
    }

    const userIds = new Set(users.map(user => user.id));
    const restaurantIds = new Set(restaurants.map(restaurant => restaurant.id));

    for (const order of orders) {
      if (!userIds.has(order.userId)) {
        throw new Error(`Order ${order.id} references a missing user.`);
      }

      if (!restaurantIds.has(order.restaurantId)) {
        throw new Error(`Order ${order.id} references a missing restaurant.`);
      }
    }

    await client.query("BEGIN");

    console.log("\nMigrating users...");

    for (const user of users) {
      await client.query(
        `INSERT INTO users
          (id, name, email, phone, "profileImage", "passwordHash", "createdAt")
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [
          user.id,
          user.name,
          user.email,
          user.phone || "",
          user.profileImage || "",
          user.passwordHash,
          user.createdAt,
        ]
      );
    }

    console.log("Migrating restaurants...");

    for (const restaurant of restaurants) {
      await client.query(
        `INSERT INTO restaurants
          (id, name, description, category, latitude, longitude, logo, "createdAt")
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [
          restaurant.id,
          restaurant.name,
          restaurant.description || "",
          restaurant.category || "Food",
          restaurant.latitude,
          restaurant.longitude,
          restaurant.logo || "",
          restaurant.createdAt,
        ]
      );
    }

    console.log("Migrating orders...");

    for (const order of orders) {
      await client.query(
        `INSERT INTO orders
          (id, "userId", "restaurantId", "restaurantName", items, total, status, "createdAt")
         VALUES ($1, $2, $3, $4, $5::jsonb, $6, $7, $8)`,
        [
          order.id,
          order.userId,
          order.restaurantId,
          order.restaurantName,
          JSON.stringify(order.items),
          order.total,
          order.status,
          order.createdAt,
        ]
      );
    }

    const verification = await client.query(`
      SELECT
        (SELECT COUNT(*) FROM users)::int AS users,
        (SELECT COUNT(*) FROM restaurants)::int AS restaurants,
        (SELECT COUNT(*) FROM orders)::int AS orders
    `);

    const migratedCounts = verification.rows[0];

    if (
      migratedCounts.users !== sourceCounts.users ||
      migratedCounts.restaurants !== sourceCounts.restaurants ||
      migratedCounts.orders !== sourceCounts.orders
    ) {
      throw new Error("Record count verification failed.");
    }

    await client.query("COMMIT");

    console.log("\n--- Migration Successful ---");
    console.log("Users:", migratedCounts.users);
    console.log("Restaurants:", migratedCounts.restaurants);
    console.log("Orders:", migratedCounts.orders);
    console.log("Total records:", 
      migratedCounts.users +
      migratedCounts.restaurants +
      migratedCounts.orders
    );

    console.log("\nAll records successfully migrated to Neon!");
  } catch (error) {
    if (client) {
      await client.query("ROLLBACK");
    }

    console.error("\nMigration failed:", error.message);
    console.log("Any incomplete database changes were rolled back.");
  } finally {
    if (client) {
      client.release();
    }

    await mongoose.disconnect();
    await pool.end();
  }
}

migrateDatabase();
