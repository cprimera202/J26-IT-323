
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const {
  getAllPatients,
  getAllDoctors,
  getAllStaff,
  setStaffActiveStatus,
  assignDoctor,
  verifyPatient
} = require("../controllers/adminController");

// All routes require ADMIN authentication
router.use(authMiddleware);
router.use(authorizeRoles("ADMIN"));

// View all registered patients
router.get("/patients", getAllPatients);

// Verify patient identity against the submitted NIC
router.patch("/patients/:patientId/verify", verifyPatient);

// View available doctors
router.get("/doctors", getAllDoctors);

// View doctor and technician staff records
router.get("/staff", getAllStaff);

// Activate or deactivate a doctor or technician account
router.patch("/staff/:staffId/status", setStaffActiveStatus);

// Assign or change patient's doctor
router.put("/assign-doctor", assignDoctor);

module.exports = router;
