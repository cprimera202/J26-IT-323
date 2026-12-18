
const mongoose = require("mongoose");

const patientImageSetSchema = new mongoose.Schema(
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

    technicianId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
imageType: {
  type: String,
  enum: [
    "Fundus Image",
    "OCT Image",
    "Fundus Angiography",
    "OCTA Image",
    "Other"
  ],
  required: true
},
    images: [
      {
        url: {
          type: String,
          required: true
        },
        publicId: {
          type: String,
          required: true
        }
      }
    ],

    

    status: {
      type: String,
      enum: ["pending", "reviewed"],
      default: "pending"
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model(
  "PatientImageSet",
  patientImageSetSchema
);
