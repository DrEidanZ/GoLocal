
require("dotenv").config();

const app = require("./src/app");
const { connectDB } = require("./src/db");

const PORT = Number(process.env.PORT) || 5000;

const startServer = async () => {
  if (!process.env.JWT_SECRET) {
    console.warn("JWT_SECRET is not set. Using the development fallback; set a private secret in backend/.env.");
  }

  await connectDB();

  app.listen(PORT, "0.0.0.0", () => {
    console.log(
      `GoLocal backend running on http://localhost:${PORT}`
    );

    console.log(
      "Restaurant API enabled at /api/restaurants"
    );
  });
};

startServer();
