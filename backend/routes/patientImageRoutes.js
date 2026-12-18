
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const uploadImages = require("../middleware/imageUpload");

const {
  getPatients,
  getPatientDetails,
  uploadImageSet,
  getDoctorImageSets,
  getImageSetById
} = require("../controllers/patientImageController");

// Technician: retrieve patients
router.get(
  "/patients",
  authMiddleware,
  (req, res, next) => {
    if (req.user.role !== "TECHNICIAN") {
      return res.status(403).json({
        success: false,
        message: "Technician access required"
      });
    }
    next();
  },
  getPatients
);

// Technician: retrieve patient and assigned doctor
router.get(
  "/patients/:patientId",
  authMiddleware,
  (req, res, next) => {
    if (req.user.role !== "TECHNICIAN") {
      return res.status(403).json({
        success: false,
        message: "Technician access required"
      });
    }
    next();
  },
  getPatientDetails
);

// Technician: upload image set
router.post(
  "/upload",
  authMiddleware,
  (req, res, next) => {
    if (req.user.role !== "TECHNICIAN") {
      return res.status(403).json({
        success: false,
        message: "Technician access required"
      });
    }
    next();
  },
  uploadImages.array("images", 10),
  uploadImageSet
);

// Doctor: retrieve their own image sets
router.get(
  "/doctor",
  authMiddleware,
  (req, res, next) => {
    if (req.user.role !== "DOCTOR") {
      return res.status(403).json({
        success: false,
        message: "Doctor access required"
      });
    }
    next();
  },
  getDoctorImageSets
);

// Doctor: view an individual image set
router.get(
  "/:id",
  authMiddleware,
  (req, res, next) => {
    if (req.user.role !== "DOCTOR") {
      return res.status(403).json({
        success: false,
        message: "Doctor access required"
      });
    }
    next();
  },
  getImageSetById
);

module.exports = router;
