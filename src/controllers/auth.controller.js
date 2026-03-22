const User = require("../models/User");
const ApiError = require("../utils/ApiError");
const asyncHandler = require("../utils/asyncHandler");
const { sendSuccess } = require("../utils/apiResponse");
const { signToken } = require("../utils/token");
const env = require("../config/env");

const createAccount = async ({ name, email, password, role }) => {
  const normalizedEmail = email.toLowerCase();
  const existingUser = await User.findOne({ email: normalizedEmail });

  if (existingUser) {
    throw new ApiError(409, "Duplicate value error", ["Email already exists."]);
  }

  const user = await User.create({
    name,
    email: normalizedEmail,
    password,
    role,
  });

  const token = signToken(user);

  return { token, user };
};

const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  const { token, user } = await createAccount({
    name,
    email,
    password,
    role: "user",
  });

  return sendSuccess(res, {
    statusCode: 201,
    message: "User registered successfully",
    data: {
      token,
      user,
    },
  });
});

const registerAdmin = asyncHandler(async (req, res) => {
  const setupKey = req.headers["x-admin-setup-key"];

  if (!setupKey || setupKey !== env.adminSetupKey) {
    throw new ApiError(403, "Forbidden", [
      "A valid x-admin-setup-key header is required to register an admin.",
    ]);
  }

  const { name, email, password } = req.body;
  const { token, user } = await createAccount({
    name,
    email,
    password,
    role: "admin",
  });

  return sendSuccess(res, {
    statusCode: 201,
    message: "Admin registered successfully",
    data: {
      token,
      user,
    },
  });
});

const loginUser = asyncHandler(async (req, res) => {
  const { password } = req.body;
  const email = req.body.email.toLowerCase();
  const user = await User.findOne({ email }).select("+password");

  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, "Authentication failed", [
      "Invalid email or password.",
    ]);
  }

  const token = signToken(user);
  const sanitizedUser = user.toObject();
  delete sanitizedUser.password;

  return sendSuccess(res, {
    message: "User logged in successfully",
    data: {
      token,
      user: sanitizedUser,
    },
  });
});

const getProfile = asyncHandler(async (req, res) =>
  sendSuccess(res, {
    message: "User profile fetched successfully",
    data: req.user,
  })
);

module.exports = {
  getProfile,
  loginUser,
  registerAdmin,
  registerUser,
};
