const Comment = require("../models/Comment");
const Ticket = require("../models/Ticket");
const User = require("../models/User");
const ApiError = require("../utils/ApiError");
const asyncHandler = require("../utils/asyncHandler");
const { sendSuccess } = require("../utils/apiResponse");
const {
  ensureTicketAccess,
  getTicketByIdOrThrow,
} = require("../utils/ticketAccess");

const ticketPopulate = [
  { path: "createdBy", select: "name email role" },
  { path: "assignedTo", select: "name email role" },
];

const applyStatusTimestamps = (ticket, nextStatus) => {
  if (!nextStatus) {
    return;
  }

  if (nextStatus === "Resolved" && ticket.status !== "Resolved") {
    ticket.resolvedAt = new Date();
  }

  if (nextStatus !== "Resolved") {
    ticket.resolvedAt = null;
  }

  if (nextStatus === "Closed" && ticket.status !== "Closed") {
    ticket.closedAt = new Date();
  }

  if (nextStatus !== "Closed") {
    ticket.closedAt = null;
  }
};

const createTicket = asyncHandler(async (req, res) => {
  const ticket = await Ticket.create({
    ...req.body,
    createdBy: req.user._id,
  });

  await ticket.populate(ticketPopulate);

  return sendSuccess(res, {
    statusCode: 201,
    message: "Ticket created successfully",
    data: ticket,
  });
});

const getTickets = asyncHandler(async (req, res) => {
  const { status, priority, category, search, page, limit, sortBy, order } =
    req.query;

  const filter = {};

  if (req.user.role !== "admin") {
    filter.createdBy = req.user._id;
  }

  if (status) {
    filter.status = status;
  }

  if (priority) {
    filter.priority = priority;
  }

  if (category) {
    filter.category = category;
  }

  if (search) {
    filter.$or = [
      { title: { $regex: search, $options: "i" } },
      { description: { $regex: search, $options: "i" } },
    ];
  }

  const skip = (page - 1) * limit;
  const sort = { [sortBy]: order === "asc" ? 1 : -1 };

  const [tickets, total] = await Promise.all([
    Ticket.find(filter)
      .populate(ticketPopulate)
      .sort(sort)
      .skip(skip)
      .limit(limit),
    Ticket.countDocuments(filter),
  ]);

  return sendSuccess(res, {
    message: "Tickets fetched successfully",
    data: tickets,
    meta: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    },
  });
});

const getTicket = asyncHandler(async (req, res) => {
  const ticket = await Ticket.findById(req.params.id).populate(ticketPopulate);

  if (!ticket) {
    throw new ApiError(404, "Ticket not found");
  }

  ensureTicketAccess(ticket, req.user);

  return sendSuccess(res, {
    message: "Ticket fetched successfully",
    data: ticket,
  });
});

const updateTicket = asyncHandler(async (req, res) => {
  const ticket = await getTicketByIdOrThrow(req.params.id);

  ensureTicketAccess(ticket, req.user);

  if (ticket.status === "Closed" && req.user.role !== "admin") {
    throw new ApiError(403, "Forbidden", [
      "Closed tickets can only be edited by an admin.",
    ]);
  }

  if (req.body.assignedTo && req.user.role !== "admin") {
    throw new ApiError(403, "Forbidden", [
      "Only admins can assign tickets.",
    ]);
  }

  if (req.body.assignedTo) {
    const assignee = await User.findById(req.body.assignedTo);

    if (!assignee) {
      throw new ApiError(404, "Assignee not found");
    }
  }

  applyStatusTimestamps(ticket, req.body.status);

  Object.assign(ticket, req.body);
  await ticket.save();
  await ticket.populate(ticketPopulate);

  return sendSuccess(res, {
    message: "Ticket updated successfully",
    data: ticket,
  });
});

const deleteTicket = asyncHandler(async (req, res) => {
  const ticket = await getTicketByIdOrThrow(req.params.id);

  ensureTicketAccess(ticket, req.user);

  await Comment.deleteMany({ ticket: ticket._id });
  await ticket.deleteOne();

  return sendSuccess(res, {
    message: "Ticket deleted successfully",
    data: {
      id: req.params.id,
    },
  });
});

const assignTicket = asyncHandler(async (req, res) => {
  const ticket = await getTicketByIdOrThrow(req.params.id);
  const assignee = await User.findById(req.body.assignedTo);

  if (!assignee) {
    throw new ApiError(404, "Assignee not found");
  }

  ticket.assignedTo = assignee._id;
  await ticket.save();
  await ticket.populate(ticketPopulate);

  return sendSuccess(res, {
    message: "Ticket assigned successfully",
    data: ticket,
  });
});

module.exports = {
  assignTicket,
  createTicket,
  deleteTicket,
  getTicket,
  getTickets,
  updateTicket,
};
