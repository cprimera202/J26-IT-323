const express = require("express");
const multer = require("multer");
const authMiddleware = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");
const {
  getMyFundusRequests,
  uploadMyFundusAttachments,
  deleteMyFundusAttachment,
  checkFundusAvailability,
  scheduleFundusRequest
} = require("../controllers/technicianController");

const router = express.Router();
const allowedAttachmentTypes = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp"
]);
const uploadFundusFiles = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024,
    files: 5
  },
  fileFilter: (req, file, callback) => {
    if (!allowedAttachmentTypes.has(file.mimetype)) {
      return callback(new Error("Only PDF, JPG, PNG, and WEBP files are allowed."));
    }
    return callback(null, true);
  }
});
const handleFundusFileUpload = (req, res, next) => {
  uploadFundusFiles.array("files", 5)(req, res, (error) => {
    if (error) {
      return res.status(error.code === "LIMIT_FILE_SIZE" ? 413 : 400).json({
        message: error.code === "LIMIT_FILE_SIZE"
          ? "Each file must be 10 MB or smaller."
          : error.message
      });
    }
    return next();
  });
};

router.use(authMiddleware);
router.use(authorizeRoles("TECHNICIAN"));

router.get("/fundus-requests", getMyFundusRequests);
router.post(
  "/fundus-requests/:requestId/attachments",
  handleFundusFileUpload,
  uploadMyFundusAttachments
);
router.delete(
  "/fundus-requests/:requestId/attachments/:attachmentId",
  deleteMyFundusAttachment
);
router.post(
  "/fundus-requests/:requestId/availability",
  checkFundusAvailability
);
router.put(
  "/fundus-requests/:requestId/schedule",
  scheduleFundusRequest
);

module.exports = router;
