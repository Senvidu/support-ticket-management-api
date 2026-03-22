const express = require("express");

const { addComment, getComments } = require("../controllers/comment.controller");
const {
  assignTicket,
  createTicket,
  deleteTicket,
  getTicket,
  getTickets,
  updateTicket,
} = require("../controllers/ticket.controller");
const { authorize, protect } = require("../middlewares/auth.middleware");
const validate = require("../middlewares/validate.middleware");
const {
  createComment,
  ticketCommentsParam,
} = require("../validations/comment.validation");
const {
  assignTicket: assignTicketValidation,
  createTicket: createTicketValidation,
  listTickets,
  ticketIdParam,
  updateTicket: updateTicketValidation,
} = require("../validations/ticket.validation");

const router = express.Router();

router
  .route("/")
  .post(protect, validate(createTicketValidation), createTicket)
  .get(protect, validate(listTickets), getTickets);

router
  .route("/:id")
  .get(protect, validate(ticketIdParam), getTicket)
  .put(protect, validate(updateTicketValidation), updateTicket)
  .delete(protect, validate(ticketIdParam), deleteTicket);

router.patch(
  "/:id/assign",
  protect,
  authorize("admin"),
  validate(assignTicketValidation),
  assignTicket
);

router
  .route("/:id/comments")
  .post(protect, validate(createComment), addComment)
  .get(protect, validate(ticketCommentsParam), getComments);

module.exports = router;
