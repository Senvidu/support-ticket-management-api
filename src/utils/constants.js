const ROLES = ["user", "admin"];
const TICKET_STATUSES = ["Open", "In Progress", "Resolved", "Closed"];
const TICKET_PRIORITIES = ["Low", "Medium", "High", "Urgent"];
const TICKET_CATEGORIES = [
  "Technical",
  "Billing",
  "Account",
  "General",
  "Feature Request",
  "Bug",
];
const TICKET_SORT_FIELDS = [
  "createdAt",
  "updatedAt",
  "priority",
  "status",
  "category",
  "title",
];

module.exports = {
  ROLES,
  TICKET_STATUSES,
  TICKET_PRIORITIES,
  TICKET_CATEGORIES,
  TICKET_SORT_FIELDS,
};
