
const { randomUUID } = require("node:crypto");
const { pool } = require("../db");

const getRestaurants = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT *
       FROM restaurants
       ORDER BY "createdAt" DESC`
    );

    res.json(result.rows);
  } catch (error) {
    console.error("Error fetching restaurants:", error);

    res.status(500).json({
      message: "Failed to fetch restaurants.",
    });
  }
};

const createRestaurant = async (req, res) => {
  try {
    const {
      name,
      description,
      category,
      latitude,
      longitude,
      logo,
      price,
    } = req.body;

    const normalizedLatitude = Number(latitude);
    const normalizedLongitude = Number(longitude);

    if (
      typeof name !== "string" || !name.trim() || name.trim().length > 160 ||
      !Number.isFinite(normalizedLatitude) || normalizedLatitude < -90 || normalizedLatitude > 90 ||
      !Number.isFinite(normalizedLongitude) || normalizedLongitude < -180 || normalizedLongitude > 180
    ) {
      return res.status(400).json({
        message: "Enter a restaurant name and valid latitude and longitude.",
      });
    }

    const normalizedPrice =
      price === "" || price === undefined || price === null
        ? null
        : Number(price);

    if (
      normalizedPrice !== null &&
      (!Number.isFinite(normalizedPrice) || normalizedPrice < 0)
    ) {
      return res.status(400).json({
        message: "Starting price must be a valid non-negative number.",
      });
    }

    const result = await pool.query(
      `INSERT INTO restaurants (
        id,
        name,
        description,
        category,
        latitude,
        longitude,
        logo,
        price
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *`,
      [
        randomUUID(),
        name.trim(),
        String(description || "").slice(0, 1000),
        category || "Food",
        normalizedLatitude,
        normalizedLongitude,
        logo || "",
        normalizedPrice,
      ]
    );

    res.status(201).json({
      message: "Restaurant created successfully.",
      restaurant: result.rows[0],
    });
  } catch (error) {
    console.error("Error creating restaurant:", error);

    res.status(500).json({
      message: "Failed to create restaurant.",
    });
  }
};

const updateRestaurant = async (req, res) => {
  try {
    const {
      name,
      description,
      category,
      latitude,
      longitude,
      logo,
      price,
    } = req.body;

    const normalizedLatitude = Number(latitude);
    const normalizedLongitude = Number(longitude);

    if (
      typeof name !== "string" || !name.trim() || name.trim().length > 160 ||
      !Number.isFinite(normalizedLatitude) || normalizedLatitude < -90 || normalizedLatitude > 90 ||
      !Number.isFinite(normalizedLongitude) || normalizedLongitude < -180 || normalizedLongitude > 180
    ) {
      return res.status(400).json({
        message: "Enter a restaurant name and valid latitude and longitude.",
      });
    }

    const normalizedPrice =
      price === "" || price === undefined || price === null
        ? null
        : Number(price);

    if (
      normalizedPrice !== null &&
      (!Number.isFinite(normalizedPrice) || normalizedPrice < 0)
    ) {
      return res.status(400).json({
        message: "Starting price must be a valid non-negative number.",
      });
    }

    const result = await pool.query(
      `UPDATE restaurants
       SET
         name = $1,
         description = $2,
         category = $3,
         latitude = $4,
         longitude = $5,
         logo = $6,
         price = $7
       WHERE id = $8
       RETURNING *`,
      [
        name.trim(),
        String(description || "").slice(0, 1000),
        category || "Food",
        normalizedLatitude,
        normalizedLongitude,
        logo || "",
        normalizedPrice,
        req.params.id,
      ]
    );

    const restaurant = result.rows[0];

    if (!restaurant) {
      return res.status(404).json({
        message: "Restaurant not found.",
      });
    }

    res.json({
      message: "Restaurant updated successfully.",
      restaurant,
    });
  } catch (error) {
    console.error("Error updating restaurant:", error);

    res.status(500).json({
      message: "Failed to update restaurant.",
    });
  }
};

const deleteRestaurant = async (req, res) => {
  try {
    const result = await pool.query(
      "DELETE FROM restaurants WHERE id = $1 RETURNING id",
      [req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Restaurant not found.",
      });
    }

    res.json({
      message: "Restaurant deleted successfully.",
    });
  } catch (error) {
    console.error("Error deleting restaurant:", error);

    res.status(500).json({
      message: "Failed to delete restaurant.",
    });
  }
};

module.exports = {
  getRestaurants,
  createRestaurant,
  updateRestaurant,
  deleteRestaurant,
};