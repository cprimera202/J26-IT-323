const express = require("express");
const router = express.Router();

const {
  register,
  login,
  getMe,
  createStaff,
  updatePatientProfile,
  uploadPatientProfilePicture
} = require("../controllers/authController");

const authMiddleware = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");
const uploadImages = require("../middleware/imageUpload");

// Patient registration
router.post("/register", register);

// All roles login
router.post("/login", login);

// Get logged-in user
router.get("/me", authMiddleware, getMe);

router.put(
  "/profile",
  authMiddleware,
  authorizeRoles("PATIENT"),
  updatePatientProfile
);

router.post(
  "/profile-picture",
  authMiddleware,
  authorizeRoles("PATIENT"),
  uploadImages.single("image"),
  uploadPatientProfilePicture
);

// Admin creates doctor or technician
router.post(
  "/create-staff",
  authMiddleware,
  authorizeRoles("ADMIN"),
  createStaff
);

module.exports = router;