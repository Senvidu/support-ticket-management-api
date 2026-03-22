const ApiError = require("../utils/ApiError");

const formatJoiErrors = (error) =>
  error.details.map((detail) => detail.message.replace(/"/g, ""));

const validate = (schemas) => (req, _res, next) => {
  const requestKeys = ["params", "query", "body"];
  const collectedErrors = [];

  requestKeys.forEach((key) => {
    if (!schemas[key]) {
      return;
    }

    const { error, value } = schemas[key].validate(req[key], {
      abortEarly: false,
      convert: true,
      stripUnknown: key !== "params",
    });

    if (error) {
      collectedErrors.push(...formatJoiErrors(error));
      return;
    }

    req[key] = value;
  });

  if (collectedErrors.length) {
    return next(new ApiError(400, "Validation failed", collectedErrors));
  }

  return next();
};

module.exports = validate;
