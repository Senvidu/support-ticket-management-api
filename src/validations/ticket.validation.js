const Joi = require("joi");

const { objectId } = require("./common.validation");
const {
  TICKET_CATEGORIES,
  TICKET_PRIORITIES,
  TICKET_SORT_FIELDS,
  TICKET_STATUSES,
} = require("../utils/constants");

const ticketFields = {
  title: Joi.string().trim().min(3).max(120).messages({
    "string.empty": "Title is required.",
  }),
  description: Joi.string().trim().min(10).max(2000).messages({
    "string.empty": "Description is required.",
  }),
  priority: Joi.string()
    .valid(...TICKET_PRIORITIES)
    .messages({
      "any.only": `Priority must be one of ${TICKET_PRIORITIES.join(", ")}.`,
    }),
  status: Joi.string()
    .valid(...TICKET_STATUSES)
    .messages({
      "any.only": `Status must be one of ${TICKET_STATUSES.join(", ")}.`,
    }),
  category: Joi.string()
    .valid(...TICKET_CATEGORIES)
    .messages({
      "any.only": `Category must be one of ${TICKET_CATEGORIES.join(", ")}.`,
    }),
};

const ticketIdParam = {
  params: Joi.object({
    id: objectId.required(),
  }),
};

const createTicket = {
  body: Joi.object({
    title: ticketFields.title.required(),
    description: ticketFields.description.required(),
    priority: ticketFields.priority.default("Medium"),
    status: ticketFields.status.default("Open"),
    category: ticketFields.category.required(),
  }),
};

const updateTicket = {
  params: ticketIdParam.params,
  body: Joi.object({
    title: ticketFields.title,
    description: ticketFields.description,
    priority: ticketFields.priority,
    status: ticketFields.status,
    category: ticketFields.category,
    assignedTo: objectId,
  }).min(1),
};

const assignTicket = {
  params: ticketIdParam.params,
  body: Joi.object({
    assignedTo: objectId.required().messages({
      "any.required": "assignedTo is required.",
    }),
  }),
};

const listTickets = {
  query: Joi.object({
    status: Joi.string().valid(...TICKET_STATUSES),
    priority: Joi.string().valid(...TICKET_PRIORITIES),
    category: Joi.string().valid(...TICKET_CATEGORIES),
    search: Joi.string().trim().max(100),
    page: Joi.number().integer().min(1).default(1).messages({
      "number.min": "Page must be greater than or equal to 1.",
    }),
    limit: Joi.number().integer().min(1).max(100).default(10).messages({
      "number.min": "Limit must be greater than or equal to 1.",
      "number.max": "Limit must be less than or equal to 100.",
    }),
    sortBy: Joi.string()
      .valid(...TICKET_SORT_FIELDS)
      .default("createdAt"),
    order: Joi.string().valid("asc", "desc").default("desc"),
  }),
};

module.exports = {
  assignTicket,
  createTicket,
  listTickets,
  ticketIdParam,
  updateTicket,
};
