
const { randomUUID } = require("node:crypto");
const bcrypt = require("bcryptjs");

const { pool } = require("../db");

const sanitizeUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  phone: user.phone || "",
  profileImage: user.profileImage || "",
  isAdmin: user.isAdmin === true,
  createdAt: user.createdAt,
});

const getUsers = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
        id,
        name,
        email,
        phone,
        "profileImage",
        "isAdmin",
        "createdAt"
      FROM users
      WHERE id = $1
      ORDER BY "createdAt" DESC`,
      [req.user.id]
    );

    res.json(result.rows.map(sanitizeUser));
  } catch (error) {
    console.error("Error fetching users:", error);

    res.status(500).json({
      message: "Failed to fetch users.",
    });
  }
};

const getCurrentUser = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
        id,
        name,
        email,
        phone,
        "profileImage",
        "isAdmin",
        "createdAt"
      FROM users
      WHERE id = $1`,
      [req.user.id]
    );

    const user = result.rows[0];

    if (!user) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    res.json({
      user: sanitizeUser(user),
    });
  } catch (error) {
    console.error("Error fetching current user:", error);

    res.status(500).json({
      message: "Failed to fetch your profile.",
    });
  }
};

const createUser = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      phone,
      profileImage,
    } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Name, email, and password are required.",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters long.",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const existingUser = await pool.query(
      "SELECT id FROM users WHERE email = $1",
      [normalizedEmail]
    );

    if (existingUser.rows.length > 0) {
      return res.status(409).json({
        message: "A user with that email already exists.",
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const result = await pool.query(
      `INSERT INTO users (
        id,
        name,
        email,
        phone,
        "profileImage",
        "passwordHash"
      )
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING
        id,
        name,
        email,
        phone,
        "profileImage",
        "isAdmin",
        "createdAt"`,
      [
        randomUUID(),
        name.trim(),
        normalizedEmail,
        phone || "",
        profileImage || "",
        passwordHash,
      ]
    );

    res.status(201).json({
      message: "User created successfully.",
      user: sanitizeUser(result.rows[0]),
    });
  } catch (error) {
    console.error("Error creating user:", error);

    if (error.code === "23505") {
      return res.status(409).json({
        message: "A user with that email already exists.",
      });
    }

    res.status(500).json({
      message: "Failed to create user.",
    });
  }
};

const updateCurrentUser = async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      profileImage,
    } = req.body;

    if (!name || !email) {
      return res.status(400).json({
        message: "Name and email are required.",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const existingUser = await pool.query(
      `SELECT id
       FROM users
       WHERE email = $1 AND id <> $2`,
      [normalizedEmail, req.user.id]
    );

    if (existingUser.rows.length > 0) {
      return res.status(409).json({
        message: "A user with that email already exists.",
      });
    }

    const result = await pool.query(
      `UPDATE users
       SET
         name = $1,
         email = $2,
         phone = $3,
         "profileImage" = $4
       WHERE id = $5
       RETURNING
         id,
         name,
         email,
         phone,
         "profileImage",
         "isAdmin",
         "createdAt"`,
      [
        name.trim(),
        normalizedEmail,
        phone || "",
        profileImage || "",
        req.user.id,
      ]
    );

    const user = result.rows[0];

    if (!user) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    res.json({
      message: "Profile updated successfully.",
      user: sanitizeUser(user),
    });
  } catch (error) {
    console.error("Error updating current user:", error);

    if (error.code === "23505") {
      return res.status(409).json({
        message: "A user with that email already exists.",
      });
    }

    res.status(500).json({
      message: "Failed to update your profile.",
    });
  }
};

const updateUser = async (req, res) => {
  try {
    if (String(req.params.id) !== String(req.user.id)) {
      return res.status(403).json({ message: "You can only update your own account." });
    }
    const {
      name,
      email,
      phone,
      profileImage,
    } = req.body;

    if (!name || !email) {
      return res.status(400).json({
        message: "Name and email are required.",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const existingUser = await pool.query(
      `SELECT id
       FROM users
       WHERE email = $1 AND id <> $2`,
      [normalizedEmail, req.params.id]
    );

    if (existingUser.rows.length > 0) {
      return res.status(409).json({
        message: "A user with that email already exists.",
      });
    }

    const result = await pool.query(
      `UPDATE users
       SET
         name = $1,
         email = $2,
         phone = $3,
         "profileImage" = $4
       WHERE id = $5
       RETURNING
         id,
         name,
         email,
         phone,
         "profileImage",
         "isAdmin",
         "createdAt"`,
      [
        name.trim(),
        normalizedEmail,
        phone || "",
        profileImage || "",
        req.params.id,
      ]
    );

    const user = result.rows[0];

    if (!user) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    res.json({
      message: "User updated successfully.",
      user: sanitizeUser(user),
    });
  } catch (error) {
    console.error("Error updating user:", error);

    if (error.code === "23505") {
      return res.status(409).json({
        message: "A user with that email already exists.",
      });
    }

    res.status(500).json({
      message: "Failed to update user.",
    });
  }
};

const deleteUser = async (req, res) => {
  try {
    if (String(req.params.id) !== String(req.user.id)) {
      return res.status(403).json({ message: "You can only delete your own account." });
    }
    const result = await pool.query(
      "DELETE FROM users WHERE id = $1 RETURNING id",
      [req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    res.json({
      message: "User deleted successfully.",
    });
  } catch (error) {
    console.error("Error deleting user:", error);

    res.status(500).json({
      message: "Failed to delete user.",
    });
  }
};

module.exports = {
  getUsers,
  getCurrentUser,
  createUser,
  updateCurrentUser,
  updateUser,
  deleteUser,
};
