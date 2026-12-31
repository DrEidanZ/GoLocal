const express = require("express");
const authenticateToken = require("../middleware/auth");
const {
  searchWithAssistant,
} = require("../controllers/assistantController");

const router = express.Router();

router.post("/search", authenticateToken, searchWithAssistant);

module.exports = router;
