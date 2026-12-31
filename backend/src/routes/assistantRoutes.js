const express = require("express");
const authenticateToken = require("../middleware/auth");
const rateLimit = require("../middleware/rateLimit");
const {
  searchWithAssistant,
} = require("../controllers/assistantController");
const {
  chatWithAssistant,
} = require("../controllers/assistantChatController");

const router = express.Router();

router.use(
  authenticateToken,
  rateLimit({
    limit: 10,
    windowMs: 60 * 1000,
    message: "You're sending messages quickly. Wait a minute and try again.",
  })
);

router.post("/search", searchWithAssistant);
router.post("/chat", chatWithAssistant);

module.exports = router;
