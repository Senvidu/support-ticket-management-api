const express = require("express");

const {
  getMyStats,
  getOverviewReport,
} = require("../controllers/report.controller");
const { authorize, protect } = require("../middlewares/auth.middleware");

const router = express.Router();

router.get("/overview", protect, authorize("admin"), getOverviewReport);
router.get("/my-stats", protect, getMyStats);

module.exports = router;
