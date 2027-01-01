
require("dotenv").config();

const app = require("./src/app");
const { connectDB } = require("./src/db");

const PORT = Number(process.env.PORT) || 5000;

const startServer = async () => {
  if (!process.env.JWT_SECRET) {
    console.error("JWT_SECRET is not set. Add a long random value to backend/.env, then start the backend again.");
    process.exit(1);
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
