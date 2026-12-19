const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    password: {
      type: String,
      required: true,
      select: false
    },
    role: {
      type: String,
      enum: ["ADMIN", "DOCTOR", "TECHNICIAN", "PATIENT"],
      required: true,
      default: "PATIENT"
    },
    phone: {
      type: String,
      trim: true,
      required: function () {
        return this.role === "PATIENT" && this.isNew;
      }
    },
    employeeId: {
      type: String,
      trim: true,
      uppercase: true,
      unique: true,
      sparse: true,
      required: function () {
        return this.role === "DOCTOR" || this.role === "TECHNICIAN";
      }
    },
    medicalLicenseNumber: {
      type: String,
      trim: true,
      uppercase: true,
      unique: true,
      sparse: true,
      required: function () {
        return this.role === "DOCTOR" || this.role === "TECHNICIAN";
      }
    },
    department: {
      type: String,
      trim: true,
      enum: [
        "Ophthalmology",
        "Vitreoretinal Unit",
        "Medical Retina",
        "Retinal Imaging Unit",
        "Biochemistry"
      ],
      required: function () {
        return this.role === "DOCTOR" || this.role === "TECHNICIAN";
      }
    },
    dateOfBirth: {
      type: Date,
      required: function () {
        return this.role === "PATIENT" && this.isNew;
      }
    },
    address: {
      type: String,
      trim: true,
      required: function () {
        return this.role === "PATIENT" && this.isNew;
      }
    },
    sex: {
      type: String,
      enum: ["Male", "Female", "Other"],
      required: function () {
        return this.role === "PATIENT" && this.isNew;
      }
    },
    nic: {
      type: String,
      trim: true,
      uppercase: true,
      unique: true,
      sparse: true,
      required: function () {
        return this.role === "PATIENT" && this.isNew;
      }
    },
    patientCode: {
      type: String,
      unique: true,
      sparse: true
    },
    profilePicture: {
      publicId: {
        type: String,
        default: null
      },
      secureUrl: {
        type: String,
        default: null
      }
    },
    accountStatus: {
      type: String,
      enum: ["PENDING", "VERIFIED", "REJECTED"],
      default: function () {
        return this.role === "PATIENT" && this.isNew ? "PENDING" : "VERIFIED";
      }
    },
    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },
    verifiedAt: {
      type: Date,
      default: null
    },
    rejectionReason: {
      type: String,
      default: null
    },
    assignedDoctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },
    isActive: {
      type: Boolean,
      default: true
    },
    resetOtpHash: {
      type: String,
      select: false
    },
    resetOtpExpiry: {
      type: Date,
      select: false
    },
    resetOtpAttempts: {
      type: Number,
      default: 0,
      select: false
    },
    resetOtpVerified: {
      type: Boolean,
      default: false,
      select: false
    },
    resetOtpLastSentAt: {
      type: Date,
      select: false
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("User", userSchema);
