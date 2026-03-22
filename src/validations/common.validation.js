const Joi = require("joi");

const objectId = Joi.string()
  .trim()
  .hex()
  .length(24)
  .messages({
    "string.hex": "Invalid MongoDB id.",
    "string.length": "Invalid MongoDB id.",
    "string.empty": "Invalid MongoDB id.",
  });

module.exports = {
  objectId,
};
