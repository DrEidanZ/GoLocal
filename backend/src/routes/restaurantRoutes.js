const express = require("express");

const {
  getRestaurants,
  createRestaurant,
  updateRestaurant,
  deleteRestaurant,
} = require("../controllers/restaurantController");

const authenticateToken = require("../middleware/auth");
const requireAdmin = require("../middleware/requireAdmin");

const router = express.Router();

router.get("/", getRestaurants);

router.post("/", authenticateToken, requireAdmin, createRestaurant);

router.put("/:id", authenticateToken, requireAdmin, updateRestaurant);

router.delete("/:id", authenticateToken, requireAdmin, deleteRestaurant);

module.exports = router;