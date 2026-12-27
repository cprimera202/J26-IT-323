const mongoose = require("mongoose");

const documentSchema = new mongoose.Schema(
  {
    fileName: {
      type: String,
      required: true,
      trim: true
    },
    publicId: {
      type: String,
      required: true
    },
    mimetype: {
      type: String,
      required: true
    },
    bytes: {
      type: Number,
      required: true
    }
  },
  { timestamps: true }
);

const doctorPatientMedicalHistorySchema = new mongoose.Schema(
  {
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true
    },
    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    sections: {
      type: mongoose.Schema.Types.Mixed,
      required: true
    },
    documents: {
      type: [documentSchema],
      default: []
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model(
  "DoctorPatientMedicalHistory",
  doctorPatientMedicalHistorySchema
);
