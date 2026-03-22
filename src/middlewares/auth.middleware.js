const jwt = require("jsonwebtoken");

const User = require("../models/User");
const ApiError = require("../utils/ApiError");
const asyncHandler = require("../utils/asyncHandler");
const env = require("../config/env");

const protect = asyncHandler(async (req, _res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new ApiError(401, "Authentication required", [
      "Provide a valid Bearer token in the Authorization header.",
    ]);
  }

  const token = authHeader.split(" ")[1];
  const decoded = jwt.verify(token, env.jwtSecret);
  const user = await User.findById(decoded.sub);

  if (!user) {
    throw new ApiError(401, "Authentication required", [
      "The user associated with this token no longer exists.",
    ]);
  }

  req.user = user;
  next();
});

const authorize = (...roles) => (req, _res, next) => {
  if (!req.user) {
    return next(
      new ApiError(401, "Authentication required", [
        "You must be logged in to access this route.",
      ])
    );
  }

  if (!roles.includes(req.user.role)) {
    return next(
      new ApiError(403, "Forbidden", [
        "You do not have permission to perform this action.",
      ])
    );
  }

  return next();
};

module.exports = {
  authorize,
  protect,
};
