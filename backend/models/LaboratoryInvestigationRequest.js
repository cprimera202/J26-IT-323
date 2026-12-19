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

const attachmentSchema = new mongoose.Schema(
  {
    fileName: {
      type: String,
      required: true,
      trim: true
    },
    senderName: {
      type: String,
      required: true,
      trim: true
    },
    mimeType: {
      type: String,
      required: true
    },
    publicId: {
      type: String,
      required: true
    },
    secureUrl: {
      type: String,
      required: true
    },
    resourceType: {
      type: String,
      enum: ["image", "raw"],
      required: true
    },
    format: {
      type: String,
      default: ""
    },
    bytes: {
      type: Number,
      required: true
    },
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  },
  { timestamps: false }
);

const laboratoryInvestigationRequestSchema = new mongoose.Schema(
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
    attachments: {
      type: [attachmentSchema],
      default: []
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
