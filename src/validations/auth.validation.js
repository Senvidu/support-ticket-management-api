const Joi = require("joi");

const register = {
  body: Joi.object({
    name: Joi.string().trim().min(2).max(80).required().messages({
      "string.empty": "Name is required.",
    }),
    email: Joi.string().trim().email().required().messages({
      "string.email": "Please provide a valid email address.",
      "string.empty": "Email is required.",
    }),
    password: Joi.string().min(8).max(128).required().messages({
      "string.min": "Password must be at least 8 characters long.",
      "string.empty": "Password is required.",
    }),
  }),
};

const login = {
  body: Joi.object({
    email: Joi.string().trim().email().required().messages({
      "string.email": "Please provide a valid email address.",
      "string.empty": "Email is required.",
    }),
    password: Joi.string().required().messages({
      "string.empty": "Password is required.",
    }),
  }),
};

module.exports = {
  login,
  register,
};
