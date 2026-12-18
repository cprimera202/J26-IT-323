const express = require("express");
const multer = require("multer");

const {
  extractReport,
  getReports,
  getPendingMedicalReports,
  getReportById,
  reviewMedicalReport,
} = require("../controllers/medicalReportController");

const authenticate = require("../middleware/authMiddleware");

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 15 * 1024 * 1024,
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === "application/pdf") {
      cb(null, true);
    } else {
      cb(new Error("Only PDF files are allowed."));
    }
  },
});

// Patient upload
router.post(
  "/upload",
  authenticate,
  upload.single("file"),
  extractReport
);

// Doctor: Get pending reports
// IMPORTANT: Must be before /:id
router.get(
  "/pending",
  authenticate,
  getPendingMedicalReports
);

// Patient: Get own reports
router.get("/", authenticate, getReports);

// View individual report
router.get("/:id", authenticate, getReportById);

// Doctor: Review report
router.put(
  "/:id/review",
  authenticate,
  reviewMedicalReport
);

module.exports = router;