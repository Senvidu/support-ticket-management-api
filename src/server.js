const app = require("./app");
const connectDB = require("./config/db");
const env = require("./config/env");

let server;

const startServer = async () => {
  try {
    await connectDB();

    server = app.listen(env.port, () => {
      console.log(`Server running on port ${env.port}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
};

process.on("unhandledRejection", (error) => {
  console.error("Unhandled rejection:", error.message);

  if (server) {
    server.close(() => process.exit(1));
    return;
  }

  process.exit(1);
});

process.on("SIGINT", () => {
  if (server) {
    server.close(() => process.exit(0));
    return;
  }

  process.exit(0);
});

startServer();
