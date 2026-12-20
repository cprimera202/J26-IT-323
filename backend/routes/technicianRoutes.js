const express = require("express");
const authMiddleware = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");
const {
  getMyFundusRequests,
  checkFundusAvailability,
  scheduleFundusRequest
} = require("../controllers/technicianController");

const router = express.Router();

router.use(authMiddleware);
router.use(authorizeRoles("TECHNICIAN"));

router.get("/fundus-requests", getMyFundusRequests);
router.post(
  "/fundus-requests/:requestId/availability",
  checkFundusAvailability
);
router.put(
  "/fundus-requests/:requestId/schedule",
  scheduleFundusRequest
);

module.exports = router;
