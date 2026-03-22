const env = require("../config/env");

const errorHandler = (error, _req, res, _next) => {
  let statusCode = error.statusCode || 500;
  let message = error.message || "Internal server error";
  let errors = error.errors || [];

  if (error.name === "ValidationError") {
    statusCode = 400;
    message = "Validation failed";
    errors = Object.values(error.errors).map((item) => item.message);
  }

  if (error.code === 11000) {
    statusCode = 409;
    message = "Duplicate value error";
    errors = [`${Object.keys(error.keyValue)[0]} already exists.`];
  }

  if (error.name === "CastError") {
    statusCode = 400;
    message = "Validation failed";
    errors = [`Invalid value provided for ${error.path}.`];
  }

  if (error.name === "JsonWebTokenError") {
    statusCode = 401;
    message = "Invalid token";
    errors = ["Please log in again using a valid token."];
  }

  if (error.name === "TokenExpiredError") {
    statusCode = 401;
    message = "Invalid token";
    errors = ["Your token has expired. Please log in again."];
  }

  const payload = {
    success: false,
    message,
  };

  if (errors.length) {
    payload.errors = errors;
  }

  if (env.nodeEnv !== "production") {
    payload.stack = error.stack;
  }

  return res.status(statusCode).json(payload);
};

module.exports = {
  errorHandler,
};
