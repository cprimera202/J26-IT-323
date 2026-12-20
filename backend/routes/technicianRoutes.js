const express = require("express");
const authMiddleware = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");
const { getMyFundusRequests } = require("../controllers/technicianController");

const router = express.Router();

router.use(authMiddleware);
router.use(authorizeRoles("TECHNICIAN"));

router.get("/fundus-requests", getMyFundusRequests);

module.exports = router;
