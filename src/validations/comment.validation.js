const Joi = require("joi");

const { objectId } = require("./common.validation");

const ticketCommentsParam = {
  params: Joi.object({
    id: objectId.required(),
  }),
};

const createComment = {
  params: ticketCommentsParam.params,
  body: Joi.object({
    content: Joi.string().trim().min(1).max(1000).required().messages({
      "string.empty": "Comment content is required.",
      "any.required": "Comment content is required.",
    }),
  }),
};

module.exports = {
  createComment,
  ticketCommentsParam,
};
