const express = require("express");

const {
  getProfile,
  loginUser,
  registerAdmin,
  registerUser,
} = require("../controllers/auth.controller");
const { protect } = require("../middlewares/auth.middleware");
const validate = require("../middlewares/validate.middleware");
const { login, register } = require("../validations/auth.validation");

const router = express.Router();

router.post("/register", validate(register), registerUser);
router.post("/register-admin", validate(register), registerAdmin);
router.post("/login", validate(login), loginUser);
router.get("/profile", protect, getProfile);

module.exports = router;
