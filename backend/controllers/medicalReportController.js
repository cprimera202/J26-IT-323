const mongoose = require("mongoose");

const {
  extractMedicalReport,
} = require("../services/medicalExtractorService");

const {
  uploadMedicalReport,
} = require("../services/cloudinaryService");

const MedicalReport = require("../models/MedicalReport");

// ======================================
// GET EXTRACTED REPORT DATE
// ======================================

const getExtractedReportDate = (extractedData) => {
  const candidates = [
    extractedData?.reportDate,
    extractedData?.report_date,
    extractedData?.metadata?.reportDate,
    extractedData?.metadata?.report_date,
  ];

  for (const candidate of candidates) {
    if (!candidate) continue;

    if (typeof candidate !== "string") continue;

    if (/^\d{4}-\d{2}-\d{2}$/.test(candidate)) {
      const date = new Date(`${candidate}T00:00:00.000Z`);

      if (!Number.isNaN(date.getTime())) return date;
    }

    if (/^\d{1,2}[/-]\d{1,2}[/-]\d{4}$/.test(candidate)) {
      const [day, month, year] = candidate.split(/[/-]/).map(Number);

      const date = new Date(Date.UTC(year, month - 1, day));

      if (
        date.getUTCFullYear() === year &&
        date.getUTCMonth() === month - 1 &&
        date.getUTCDate() === day
      ) {
        return date;
      }
    }

    const date = new Date(candidate);

    if (!Number.isNaN(date.getTime())) return date;
  }

  return null;
};

// ======================================
// 1. PATIENT UPLOAD AND EXTRACT REPORT
// ======================================

const extractReport = async (req, res) => {
  let uploadedFile = null;
  let report = null;

  try {
    if (!req.file) {
      return res.status(400).json({
        message: "Please upload a medical report.",
      });
    }

    const patientId = req.user?._id || req.user?.id;

    if (!patientId) {
      return res.status(401).json({
        message: "Authentication required.",
      });
    }

    // Validate PDF signature
    if (req.file.buffer.subarray(0, 5).toString() !== "%PDF-") {
      return res.status(400).json({
        message: "Invalid PDF file.",
      });
    }

    // Upload PDF to Cloudinary
    uploadedFile = await uploadMedicalReport(req.file);

    // Create MongoDB report
    report = await MedicalReport.create({
      patientId,
      fileName: req.file.originalname,
      cloudinaryPublicId: uploadedFile.publicId,
      cloudinaryUrl: uploadedFile.secureUrl,
      processingStatus: "processing",
    });

    // Python extraction
    let result;

    try {
      result = await extractMedicalReport(req.file);
    } catch (error) {
      report.processingStatus = "failed";

      report.extractionError =
        error.response?.data?.detail || error.message;

      await report.save();

      return res.status(502).json({
        message: "PDF uploaded, but medical extraction failed.",
        reportId: report._id,
        processingStatus: "failed",
      });
    }

    // Get extracted data
    const extractedData = result.data || result;

    // Save extracted parameters
    report.tests = Array.isArray(extractedData.tests)
      ? extractedData.tests
      : [];

    report.extractionData = extractedData;

    report.reportDate = getExtractedReportDate(extractedData);

    report.processingStatus = "completed";

    report.reviewStatus = "pending_review";

    await report.save();

    return res.status(201).json({
      message: "Medical report uploaded and extracted successfully.",

      data: {
        reportId: report._id,
        fileName: report.fileName,
        reportDate: report.reportDate,
        processingStatus: report.processingStatus,
        reviewStatus: report.reviewStatus,
        tests: report.tests,
      },
    });
  } catch (error) {
    console.error("Medical report error:", error);

    if (uploadedFile && !report) {
      try {
        const cloudinary = require("../config/cloudinary");

        await cloudinary.uploader.destroy(
          uploadedFile.publicId,
          {
            resource_type: "raw",
            type: "authenticated",
          }
        );
      } catch (cleanupError) {
        console.error("Cloudinary cleanup error:", cleanupError.message);
      }
    }

    return res.status(500).json({
      message: "Failed to process medical report.",
      error: error.message,
    });
  }
};

// ======================================
// 2. GET PATIENT REPORTS
// ======================================

const getReports = async (req, res) => {
  try {
    const patientId = req.user?._id || req.user?.id;

    const reports = await MedicalReport.find({
      patientId,
    })
      .select("-extractionError")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      data: reports,
    });
  } catch (error) {
    console.error("Get medical reports error:", error);

    return res.status(500).json({
      message: "Failed to retrieve medical reports.",
    });
  }
};

// ======================================
// 3. GET PENDING REPORTS FOR DOCTOR
// ======================================

const getPendingMedicalReports = async (req, res) => {
  try {
    // Only doctors and admins can access pending reports
    if (!["DOCTOR", "ADMIN"].includes(req.user?.role)) {
      return res.status(403).json({
        message: "Only doctors can access pending medical reports.",
      });
    }

    const reports = await MedicalReport.find({
      processingStatus: "completed",
      reviewStatus: "pending_review",
    })
      .select("-extractionError")
      .populate("patientId", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      data: reports,
    });
  } catch (error) {
    console.error("Get pending medical reports error:", error);

    return res.status(500).json({
      message: "Failed to retrieve pending medical reports.",
    });
  }
};

// ======================================
// 4. GET SINGLE REPORT
// ======================================

const getReportById = async (req, res) => {
  try {
    const report = await MedicalReport.findById(req.params.id);

    if (!report) {
      return res.status(404).json({
        message: "Medical report not found.",
      });
    }

    const patientId = req.user?._id || req.user?.id;

    const isOwner =
      report.patientId.toString() === patientId?.toString();

    const isMedicalStaff = [
      "DOCTOR",
      "TECHNICIAN",
      "ADMIN",
    ].includes(req.user?.role);

    if (!isOwner && !isMedicalStaff) {
      return res.status(403).json({
        message: "You do not have permission to access this report.",
      });
    }

    return res.status(200).json({
      data: report,
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid medical report ID.",
      });
    }

    console.error("Get medical report error:", error);

    return res.status(500).json({
      message: "Failed to retrieve the medical report.",
    });
  }
};

// ======================================
// 5. DOCTOR BULK APPROVAL / REJECTION
// ======================================

const reviewMedicalReport = async (req, res) => {
  try {
    const { id } = req.params;
    const { action, tests } = req.body;

    const doctorId = req.user?._id || req.user?.id;

    // Verify doctor
    if (!["DOCTOR", "ADMIN"].includes(req.user?.role)) {
      return res.status(403).json({
        message: "Only authorized doctors can review reports.",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid report ID.",
      });
    }

    const report = await MedicalReport.findById(id);

    if (!report) {
      return res.status(404).json({
        message: "Medical report not found.",
      });
    }

    if (report.processingStatus !== "completed") {
      return res.status(400).json({
        message: "Report extraction is not completed.",
      });
    }

    if (report.reviewStatus !== "pending_review") {
      return res.status(400).json({
        message: "This report has already been reviewed.",
      });
    }

    // Reject entire report
    if (action === "reject") {
      report.reviewStatus = "rejected";
      report.reviewedBy = doctorId;
      report.reviewedAt = new Date();

      await report.save();

      return res.status(200).json({
        message: "Medical report rejected successfully.",
        reviewStatus: report.reviewStatus,
      });
    }

    if (action !== "approve") {
      return res.status(400).json({
        message: "Invalid review action.",
      });
    }

    if (!Array.isArray(tests) || tests.length === 0) {
      return res.status(400).json({
        message: "All extracted tests must be submitted.",
      });
    }

    const originalTests = report.tests || [];

    if (tests.length !== originalTests.length) {
      return res.status(400).json({
        message: "All extracted tests must be included.",
      });
    }

    // Validate all tests and parameters
    for (let i = 0; i < originalTests.length; i++) {
      const originalTest = originalTests[i];
      const reviewedTest = tests[i];

      if (
        reviewedTest.test_name !== originalTest.test_name ||
        !Array.isArray(reviewedTest.parameters) ||
        reviewedTest.parameters.length !== originalTest.parameters.length
      ) {
        return res.status(400).json({
          message: "Submitted tests do not match extracted tests.",
        });
      }

      for (let j = 0; j < originalTest.parameters.length; j++) {
        const originalParameter = originalTest.parameters[j];
        const reviewedParameter = reviewedTest.parameters[j];

        if (
          !reviewedParameter ||
          reviewedParameter.parameter !== originalParameter.parameter ||
          !Object.prototype.hasOwnProperty.call(
            reviewedParameter,
            "value"
          )
        ) {
          return res.status(400).json({
            message: "All extracted parameters must be included correctly.",
          });
        }

        if (
          reviewedParameter.value !== null &&
          !["number", "string"].includes(typeof reviewedParameter.value)
        ) {
          return res.status(400).json({
            message: "Invalid parameter value.",
          });
        }
      }
    }

    // Save entire reviewed collection
    report.reviewedTests = tests;

    report.reviewStatus = "approved";

    report.reviewedBy = doctorId;

    report.reviewedAt = new Date();

    await report.save();

    return res.status(200).json({
      message: "All medical parameters approved successfully.",

      data: {
        reportId: report._id,
        reviewStatus: report.reviewStatus,
        reviewedTests: report.reviewedTests,
        reviewedBy: report.reviewedBy,
        reviewedAt: report.reviewedAt,
      },
    });
  } catch (error) {
    console.error("Medical report review error:", error);

    return res.status(500).json({
      message: "Failed to review medical report.",
    });
  }
};





// ======================================
// EXPORT ALL CONTROLLERS
// ======================================

module.exports = {
  extractReport,
  getReports,
  getPendingMedicalReports,
  getReportById,
  reviewMedicalReport,
 
};