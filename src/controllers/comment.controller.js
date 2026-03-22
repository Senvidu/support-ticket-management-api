const Comment = require("../models/Comment");
const Ticket = require("../models/Ticket");
const asyncHandler = require("../utils/asyncHandler");
const { sendSuccess } = require("../utils/apiResponse");
const { ensureTicketAccess } = require("../utils/ticketAccess");
const ApiError = require("../utils/ApiError");

const commentPopulate = {
  path: "user",
  select: "name email role",
};

const addComment = asyncHandler(async (req, res) => {
  const ticket = await Ticket.findById(req.params.id);

  if (!ticket) {
    throw new ApiError(404, "Ticket not found");
  }

  ensureTicketAccess(ticket, req.user);

  const comment = await Comment.create({
    ticket: ticket._id,
    user: req.user._id,
    content: req.body.content,
  });

  await comment.populate(commentPopulate);

  return sendSuccess(res, {
    statusCode: 201,
    message: "Comment added successfully",
    data: comment,
  });
});

const getComments = asyncHandler(async (req, res) => {
  const ticket = await Ticket.findById(req.params.id);

  if (!ticket) {
    throw new ApiError(404, "Ticket not found");
  }

  ensureTicketAccess(ticket, req.user);

  const comments = await Comment.find({ ticket: ticket._id })
    .populate(commentPopulate)
    .sort({ createdAt: 1 });

  return sendSuccess(res, {
    message: "Comments fetched successfully",
    data: comments,
  });
});

module.exports = {
  addComment,
  getComments,
};
