const mongoose = require("mongoose");

const Comment = require("../models/Comment");
const Ticket = require("../models/Ticket");
const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");
const { sendSuccess } = require("../utils/apiResponse");

const groupCountsByField = async (match, field) => {
  const results = await Ticket.aggregate([
    { $match: match },
    {
      $group: {
        _id: `$${field}`,
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  return results.reduce((accumulator, item) => {
    accumulator[item._id || "Unassigned"] = item.count;
    return accumulator;
  }, {});
};

const getOverviewReport = asyncHandler(async (_req, res) => {
  const [totalTickets, totalUsers, statusCounts, priorityCounts, categoryCounts] =
    await Promise.all([
      Ticket.countDocuments(),
      User.countDocuments(),
      groupCountsByField({}, "status"),
      groupCountsByField({}, "priority"),
      groupCountsByField({}, "category"),
    ]);

  return sendSuccess(res, {
    message: "Overview report fetched successfully",
    data: {
      totalTickets,
      totalUsers,
      groupedByStatus: statusCounts,
      groupedByPriority: priorityCounts,
      groupedByCategory: categoryCounts,
    },
  });
});

const getMyStats = asyncHandler(async (req, res) => {
  const userId = new mongoose.Types.ObjectId(req.user._id.toString());

  const [
    createdByMeTotal,
    assignedToMeTotal,
    createdByMeByStatus,
    createdByMeByPriority,
    assignedToMeByStatus,
    commentsWritten,
  ] = await Promise.all([
    Ticket.countDocuments({ createdBy: req.user._id }),
    Ticket.countDocuments({ assignedTo: req.user._id }),
    groupCountsByField({ createdBy: userId }, "status"),
    groupCountsByField({ createdBy: userId }, "priority"),
    groupCountsByField({ assignedTo: userId }, "status"),
    Comment.countDocuments({ user: req.user._id }),
  ]);

  return sendSuccess(res, {
    message: "User stats fetched successfully",
    data: {
      createdByMe: {
        total: createdByMeTotal,
        groupedByStatus: createdByMeByStatus,
        groupedByPriority: createdByMeByPriority,
      },
      assignedToMe: {
        total: assignedToMeTotal,
        groupedByStatus: assignedToMeByStatus,
      },
      commentsWritten,
    },
  });
});

module.exports = {
  getMyStats,
  getOverviewReport,
};
