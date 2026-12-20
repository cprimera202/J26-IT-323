const mongoose = require("mongoose");

const fundusInvestigationRequestSchema = new mongoose.Schema(
  {
    testId: {
      type: String,
      required: true,
      unique: true,
      sparse: true,
      immutable: true
    },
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
    technicianId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },
    investigation: {
      type: String,
      enum: ["Fundus Photography"],
      default: "Fundus Photography",
      required: true
    },
    eye: {
      type: String,
      enum: ["Right Eye (OD)", "Both", "Left Eye (OS)"],
      required: true
    },
    photographyType: {
      type: String,
      enum: [
        "Color Fundus Photography",
        "Red-Free Photography",
        "Widefield Fundus Photography"
      ],
      required: true
    },
    indication: {
      type: String,
      enum: [
        "DR Screening",
        "DR Severity Grading",
        "Diabetic Retinopathy Follow-up",
        "Suspected Retinal Abnormality",
        "Other"
      ],
      required: true
    },
    dilation: {
      type: String,
      enum: ["As Required", "Dilated", "Non-dilated"],
      required: true
    },
    priority: {
      type: String,
      enum: ["Routine", "Urgent", "Emergency"],
      required: true,
      default: "Routine"
    },
    dateCondition: {
      type: String,
      enum: ["before", "on"],
      required: true
    },
    preferredExaminationDate: {
      type: Date,
      required: true
    },
    scheduledDate: {
      type: Date,
      default: null
    },
    timeSlot: {
      type: String,
      enum: ["08:00-10:00", "12:00-14:00", "15:00-17:00"],
      default: null
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 500,
      default: ""
    },
    status: {
      type: String,
      enum: ["requested", "scheduled", "completed", "cancelled"],
      default: "requested"
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model(
  "FundusInvestigationRequest",
  fundusInvestigationRequestSchema
);
