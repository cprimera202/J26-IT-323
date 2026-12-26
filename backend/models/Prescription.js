const mongoose = require("mongoose");

const MedicationSchema = new mongoose.Schema(
  {
    medicationName: {
      type: String,
      required: true,
      trim: true
    },
    strength: {
      type: String,
      trim: true,
      default: ""
    },
    dosage: {
      type: String,
      required: true,
      trim: true
    },
    route: {
      type: String,
      enum: [
        "Oral",
        "Topical",
        "Intravitreal",
        "Intravenous",
        "Intramuscular",
        "Subcutaneous",
        "Other"
      ],
      default: "Oral"
    },
    frequency: {
      type: String,
      enum: [
        "Once daily",
        "Twice daily",
        "Three times daily",
        "Four times daily",
        "Weekly",
        "Monthly",
        "As directed",
        "Other"
      ],
      required: true
    },
    duration: {
      type: String,
      required: true,
      trim: true
    },
    quantity: {
      type: String,
      trim: true,
      default: ""
    },
    instructions: {
      type: String,
      trim: true,
      default: ""
    }
  },
  { _id: false }
);

const PrescriptionSchema = new mongoose.Schema(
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
    treatmentPlanId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "TreatmentPlan",
      default: null
    },
    prescriptionDate: {
      type: Date,
      required: true
    },
    diagnosis: {
      type: String,
      trim: true,
      default: ""
    },
    medications: {
      type: [MedicationSchema],
      required: true,
      validate: {
        validator: (medications) =>
          Array.isArray(medications) && medications.length > 0,
        message: "At least one medication is required."
      }
    },
    notes: {
      type: String,
      trim: true,
      default: ""
    },
    status: {
      type: String,
      enum: ["Draft", "Issued"],
      default: "Draft",
      required: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Prescription", PrescriptionSchema);
