const { pool } = require("../db");

// Runs after authenticateToken. Checks the database rather than the token so
// that granting or revoking admin access takes effect immediately.
const requireAdmin = async (req, res, next) => {
  try {
    const result = await pool.query(
      'SELECT "isAdmin" FROM users WHERE id = $1',
      [req.user.id]
    );

    if (result.rows[0]?.isAdmin !== true) {
      return res.status(403).json({
        message: "Admin access is required.",
      });
    }

    return next();
  } catch (error) {
    console.error("Admin check failed:", error);

    return res.status(500).json({
      message: "Failed to verify admin access.",
    });
  }
};

module.exports = requireAdmin;
