const Ticket = require("../models/Ticket");
const ApiError = require("./ApiError");

const getTicketByIdOrThrow = async (ticketId) => {
  const ticket = await Ticket.findById(ticketId);

  if (!ticket) {
    throw new ApiError(404, "Ticket not found");
  }

  return ticket;
};

const userOwnsTicket = (ticket, userId) => {
  const createdById =
    ticket.createdBy && ticket.createdBy._id ? ticket.createdBy._id : ticket.createdBy;

  return createdById.toString() === userId.toString();
};

const ensureTicketAccess = (ticket, user) => {
  if (user.role === "admin") {
    return;
  }

  if (!userOwnsTicket(ticket, user._id)) {
    throw new ApiError(403, "Forbidden", [
      "You do not have permission to access this ticket.",
    ]);
  }
};

module.exports = {
  ensureTicketAccess,
  getTicketByIdOrThrow,
  userOwnsTicket,
};
