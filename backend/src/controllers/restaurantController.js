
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
    } = req.body;

    if (
      !name ||
      latitude === undefined ||
      longitude === undefined
    ) {
      return res.status(400).json({
        message: "Name, latitude, and longitude are required.",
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
        logo
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *`,
      [
        String(Date.now()),
        name,
        description || "",
        category || "Food",
        Number(latitude),
        Number(longitude),
        logo || "",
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
    } = req.body;

    if (
      !name ||
      latitude === undefined ||
      longitude === undefined
    ) {
      return res.status(400).json({
        message: "Name, latitude, and longitude are required.",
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
         logo = $6
       WHERE id = $7
       RETURNING *`,
      [
        name,
        description || "",
        category || "Food",
        Number(latitude),
        Number(longitude),
        logo || "",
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