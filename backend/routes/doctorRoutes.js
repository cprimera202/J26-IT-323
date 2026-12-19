
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const {
  getMyPatients
} = require("../controllers/doctorController");
const {
  createLaboratoryInvestigationRequest
} = require("../controllers/laboratoryInvestigationController");

router.use(authMiddleware);
router.use(authorizeRoles("DOCTOR"));

// Get patients assigned to logged-in doctor
router.get("/patients", getMyPatients);
router.post(
  "/patients/:patientId/laboratory-investigations",
  createLaboratoryInvestigationRequest
);

module.exports = router;
