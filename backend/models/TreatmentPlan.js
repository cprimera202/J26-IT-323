const mongoose = require("mongoose");

const TreatmentPlanSchema = new mongoose.Schema(
  {
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    title: {
      type: String,
      required: true,
      trim: true
    },
    startDate: {
      type: Date,
      required: true
    },
    affectedEye: {
      type: String,
      enum: ["Right Eye", "Left Eye", "Both Eyes"],
      default: "Both Eyes"
    },
    treatmentType: {
      type: String,
      enum: [
        "Anti-VEGF Injection",
        "Laser Treatment",
        "Surgical Treatment",
        "Observation / Monitoring",
        "Combination Treatment"
      ],
      default: "Anti-VEGF Injection"
    },
    treatmentDescription: {
      type: String,
      required: true,
      trim: true
    },
    monitoringMethods: {
      type: [String],
      enum: [
        "Fundus Examination",
        "OCT Examination",
        "OCTA Examination",
        "Visual Acuity Test",
        "Intraocular Pressure",
        "Blood Glucose Monitoring"
      ],
      default: []
    },
    nextMonitoringDate: {
      type: Date,
      default: null
    },
    monitoringInstructions: {
      type: String,
      trim: true,
      default: ""
    },
    doctorEvaluation: {
      type: String,
      required: true,
      trim: true
    },
    treatmentGoals: {
      type: String,
      trim: true,
      default: ""
    },
    status: {
      type: String,
      enum: ["Active", "Completed", "On Hold"],
      default: "Active"
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("TreatmentPlan", TreatmentPlanSchema);
