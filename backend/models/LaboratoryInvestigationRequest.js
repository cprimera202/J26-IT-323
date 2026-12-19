const mongoose = require("mongoose");

const investigationSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true
    },
    name: {
      type: String,
      required: true
    },
    category: {
      type: String,
      required: true
    },
    unit: {
      type: String,
      required: true
    }
  },
  { _id: false }
);

const laboratoryInvestigationRequestSchema = new mongoose.Schema(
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
    doctorName: {
      type: String,
      required: true,
      trim: true
    },
    requestedAt: {
      type: Date,
      required: true,
      default: Date.now
    },
    investigationDate: {
      type: Date,
      required: true
    },
    investigations: {
      type: [investigationSchema],
      required: true,
      validate: {
        validator: (investigations) => investigations.length > 0,
        message: "At least one investigation is required"
      }
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: ""
    },
    status: {
      type: String,
      enum: ["REQUESTED", "COMPLETED", "CANCELLED"],
      default: "REQUESTED"
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model(
  "LaboratoryInvestigationRequest",
  laboratoryInvestigationRequestSchema
);
