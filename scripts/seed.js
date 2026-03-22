const connectDB = require("../src/config/db");
const env = require("../src/config/env");
const Comment = require("../src/models/Comment");
const Ticket = require("../src/models/Ticket");
const User = require("../src/models/User");

const ensureUser = async ({ name, email, password, role }) => {
  let user = await User.findOne({ email });

  if (!user) {
    user = await User.create({ name, email, password, role });
  }

  return user;
};

const seed = async () => {
  try {
    await connectDB();

    const admin = await ensureUser({
      name: env.adminName,
      email: env.adminEmail,
      password: env.adminPassword,
      role: "admin",
    });

    const firstUser = await ensureUser({
      name: "Jane Customer",
      email: "jane.customer@example.com",
      password: "Password@123",
      role: "user",
    });

    const secondUser = await ensureUser({
      name: "John Reporter",
      email: "john.reporter@example.com",
      password: "Password@123",
      role: "user",
    });

    const existingTickets = await Ticket.countDocuments();

    if (!existingTickets) {
      const createdTickets = await Ticket.insertMany([
        {
          title: "Unable to log in after password reset",
          description:
            "I reset my password successfully but the login form still rejects my credentials.",
          priority: "High",
          status: "Open",
          category: "Account",
          createdBy: firstUser._id,
          assignedTo: admin._id,
        },
        {
          title: "Billing page shows duplicate invoice",
          description:
            "The billing dashboard displays the March invoice twice for the same subscription.",
          priority: "Medium",
          status: "In Progress",
          category: "Billing",
          createdBy: secondUser._id,
          assignedTo: admin._id,
        },
      ]);

      await Comment.insertMany([
        {
          ticket: createdTickets[0]._id,
          user: firstUser._id,
          content: "This started happening immediately after the password reset flow.",
        },
        {
          ticket: createdTickets[1]._id,
          user: admin._id,
          content: "Investigating the invoice generation logic now.",
        },
      ]);
    }

    console.log("Seed completed successfully.");
    console.log(`Admin email: ${admin.email}`);
    console.log(`Admin password: ${env.adminPassword}`);
    process.exit(0);
  } catch (error) {
    console.error("Seed failed:", error.message);
    process.exit(1);
  }
};

seed();
