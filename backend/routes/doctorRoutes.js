
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const {
  getMyPatients
} = require("../controllers/doctorController");
const {
  getPatientLaboratoryInvestigationRequests,
  createLaboratoryInvestigationRequest
} = require("../controllers/laboratoryInvestigationController");
const {
  getImagingTechnicians,
  getPatientFundusRequests,
  createPatientFundusRequest
} = require("../controllers/fundusInvestigationController");
const {
  getPatientTreatmentPlans,
  createTreatmentPlan,
  updateTreatmentPlan,
  deleteTreatmentPlan
} = require("../controllers/treatmentPlanController");

router.use(authMiddleware);
router.use(authorizeRoles("DOCTOR"));

// Get patients assigned to logged-in doctor
router.get("/patients", getMyPatients);
router.get(
  "/patients/:patientId/laboratory-investigations",
  getPatientLaboratoryInvestigationRequests
);
router.post(
  "/patients/:patientId/laboratory-investigations",
  createLaboratoryInvestigationRequest
);
router.get("/imaging-technicians", getImagingTechnicians);
router.get(
  "/patients/:patientId/fundus-investigations",
  getPatientFundusRequests
);
router.post(
  "/patients/:patientId/fundus-investigations",
  createPatientFundusRequest
);
router.get(
  "/patients/:patientId/treatment-plans",
  getPatientTreatmentPlans
);
router.post(
  "/patients/:patientId/treatment-plans",
  createTreatmentPlan
);
router.put(
  "/patients/:patientId/treatment-plans/:planId",
  updateTreatmentPlan
);
router.delete(
  "/patients/:patientId/treatment-plans/:planId",
  deleteTreatmentPlan
);

module.exports = router;
