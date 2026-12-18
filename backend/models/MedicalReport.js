
const mongoose = require("mongoose");

// Individual extracted medical parameter
const ParameterSchema = new mongoose.Schema(
  {
    parameter: {
      type: String,
      required: true,
      trim: true,
    },
    value: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    unit: {
      type: String,
      default: null,
    },
    reference_range: {
      type: String,
      default: null,
    },
    status: {
      type: String,
      default: null,
    },
  },
  { _id: false }
);

// A medical test containing multiple parameters
const TestSchema = new mongoose.Schema(
  {
    test_name: {
      type: String,
      required: true,
      trim: true,
    },
    parameters: {
      type: [ParameterSchema],
      default: [],
    },
  },
  { _id: false }
);

// Main medical report
const MedicalReportSchema = new mongoose.Schema(
  {
    // Patient who uploaded the report
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    // Uploaded PDF details
    fileName: {
      type: String,
      required: true,
    },
    cloudinaryPublicId: {
      type: String,
      required: true,
    },
    cloudinaryUrl: {
      type: String,
      required: true,
    },

    reportDate: {
      type: Date,
      default: null,
    },

    // Python AI extraction status
    processingStatus: {
      type: String,
      enum: ["uploaded", "processing", "completed", "failed"],
      default: "uploaded",
    },

    // Original parameters extracted by AI
    tests: {
      type: [TestSchema],
      default: [],
    },

    extractionData: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },

    extractionError: {
      type: String,
      default: null,
    },

    // Doctor's review status for the entire report
    reviewStatus: {
      type: String,
      enum: [
        "not_ready",
        "pending_review",
        "approved",
        "rejected",
      ],
      default: "not_ready",
    },

    // Complete set of parameters corrected/reviewed by doctor
    reviewedTests: {
      type: [TestSchema],
      default: [],
    },

    // Doctor who reviewed the report
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    // Review date and time
    reviewedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("MedicalReport", MedicalReportSchema);
