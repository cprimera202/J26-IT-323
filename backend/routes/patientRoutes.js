const express = require("express");
const multer = require("multer");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");
const {
  getMyLaboratoryInvestigationRequests,
  uploadMyLaboratoryInvestigationAttachments,
  deleteMyLaboratoryInvestigationAttachment
} = require("../controllers/laboratoryInvestigationController");
const {
  getMyFundusRequests
} = require("../controllers/fundusInvestigationController");
const {
  getMyTreatmentPlans
} = require("../controllers/treatmentPlanController");
const {
  getMyPrescriptions
} = require("../controllers/prescriptionController");

const allowedFileTypes = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp"
]);
const uploadLabFiles = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024,
    files: 5
  },
  fileFilter: (req, file, callback) => {
    if (!allowedFileTypes.has(file.mimetype)) {
      return callback(new Error("Only PDF, JPG, PNG, and WEBP files are allowed"));
    }
    return callback(null, true);
  }
});
const handleLabFileUpload = (req, res, next) => {
  uploadLabFiles.array("files", 5)(req, res, (error) => {
    if (error) {
      return res.status(error.code === "LIMIT_FILE_SIZE" ? 413 : 400).json({
        message: error.code === "LIMIT_FILE_SIZE"
          ? "Each file must be 10 MB or smaller"
          : error.message
      });
    }
    return next();
  });
};

router.use(authMiddleware);
router.use(authorizeRoles("PATIENT"));

router.get("/laboratory-investigations", getMyLaboratoryInvestigationRequests);
router.get("/fundus-investigations", getMyFundusRequests);
router.get("/treatment-plans", getMyTreatmentPlans);
router.get("/prescriptions", getMyPrescriptions);
router.post(
  "/laboratory-investigations/:requestId/attachments",
  handleLabFileUpload,
  uploadMyLaboratoryInvestigationAttachments
);
router.delete(
  "/laboratory-investigations/:requestId/attachments/:attachmentId",
  deleteMyLaboratoryInvestigationAttachment
);

module.exports = router;
