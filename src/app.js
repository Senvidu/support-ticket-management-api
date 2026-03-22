const cors = require("cors");
const express = require("express");
const rateLimit = require("express-rate-limit");
const helmet = require("helmet");
const morgan = require("morgan");

const env = require("./config/env");
const { errorHandler } = require("./middlewares/error.middleware");
const ApiError = require("./utils/ApiError");
const { sendSuccess } = require("./utils/apiResponse");

const authRoutes = require("./routes/auth.routes");
const ticketRoutes = require("./routes/ticket.routes");
const reportRoutes = require("./routes/report.routes");

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: true,
    credentials: true,
  })
);
app.use(
  rateLimit({
    windowMs: env.rateLimitWindowMs,
    max: env.rateLimitMax,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      message: "Too many requests",
      errors: ["Please try again later."],
    },
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

if (env.nodeEnv !== "test") {
  app.use(morgan(env.nodeEnv === "production" ? "combined" : "dev"));
}

app.get("/api/health", (_req, res) =>
  sendSuccess(res, {
    message: "Support Ticket Management API is running",
    data: {
      status: "ok",
    },
  })
);

app.use("/api/auth", authRoutes);
app.use("/api/tickets", ticketRoutes);
app.use("/api/reports", reportRoutes);

app.use((req, _res, next) => {
  next(
    new ApiError(404, "Route not found", [
      `No route matches ${req.method} ${req.originalUrl}.`,
    ])
  );
});

app.use(errorHandler);

module.exports = app;
