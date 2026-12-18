
const User = require("../models/User");
const mongoose = require("mongoose");
const { ensurePatientCodes } = require("../services/patientCodeService");

// GET ALL PATIENTS
exports.getAllPatients = async (req, res) => {
  try {
    const patientQuery = {
      role: "PATIENT"
    };

    await ensurePatientCodes(patientQuery);

    const patients = await User.find(patientQuery)
      .select("patientCode fullName email phone isActive assignedDoctor dateOfBirth address sex nic accountStatus verifiedAt createdAt")
      .populate("assignedDoctor", "fullName email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: patients.length,
      patients
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.verifyPatient = async (req, res) => {
  try {
    const { patientId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(patientId)) {
      return res.status(400).json({ success: false, message: "Invalid patient ID" });
    }

    const existingPatient = await User.findOne({
      _id: patientId,
      role: "PATIENT"
    }).select("nic accountStatus");
    if (!existingPatient) {
      return res.status(404).json({ success: false, message: "Patient not found" });
    }
    if (existingPatient.accountStatus === "VERIFIED") {
      return res.status(409).json({
        success: false,
        message: "Patient account has already been verified"
      });
    }
    if (!/^(?:\d{9}[VX]|\d{12})$/.test(existingPatient.nic || "")) {
      return res.status(400).json({
        success: false,
        message: "A valid NIC must be on file before verifying this account"
      });
    }

    const patient = await User.findOneAndUpdate(
      {
        _id: patientId,
        role: "PATIENT",
        nic: existingPatient.nic,
        $or: [
          { accountStatus: "PENDING" },
          { accountStatus: { $exists: false } }
        ]
      },
      {
        $set: {
          accountStatus: "VERIFIED",
          isActive: true,
          verifiedBy: req.user.id,
          verifiedAt: new Date(),
          rejectionReason: null
        }
      },
      { new: true, runValidators: true }
    ).select("fullName email phone dateOfBirth address sex nic accountStatus isActive verifiedAt");

    if (!patient) {
      return res.status(409).json({
        success: false,
        message: "Patient account status changed. Refresh the list before continuing."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Patient account verified successfully",
      patient
    });
  } catch (error) {
    console.error("Patient account verification failed:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to verify patient account"
    });
  }
};


// GET ALL DOCTORS
exports.getAllDoctors = async (req, res) => {
  try {
    const doctors = await User.find({
      role: "DOCTOR",
      isActive: true
    })
      .select("fullName email phone")
      .sort({ fullName: 1 });

    res.status(200).json({
      success: true,
      count: doctors.length,
      doctors
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// GET ALL STAFF MEMBERS
exports.getAllStaff = async (req, res) => {
  try {
    const staff = await User.find({
      role: { $in: ["DOCTOR", "TECHNICIAN"] }
    })
      .select("fullName email phone employeeId medicalLicenseNumber department role isActive createdAt")
      .sort({ role: 1, fullName: 1 });

    res.status(200).json({
      success: true,
      count: staff.length,
      staff
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.setStaffActiveStatus = async (req, res) => {
  try {
    const { staffId } = req.params;
    const { isActive } = req.body;

    if (!mongoose.Types.ObjectId.isValid(staffId)) {
      return res.status(400).json({ success: false, message: "Invalid staff ID" });
    }
    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isActive must be true or false"
      });
    }

    const staff = await User.findOneAndUpdate(
      {
        _id: staffId,
        role: { $in: ["DOCTOR", "TECHNICIAN"] }
      },
      { $set: { isActive } },
      { new: true, runValidators: true }
    ).select("fullName email phone employeeId medicalLicenseNumber department role isActive");

    if (!staff) {
      return res.status(404).json({
        success: false,
        message: "Staff member not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: `Staff account ${isActive ? "activated" : "deactivated"} successfully`,
      staff
    });
  } catch (error) {
    console.error("Staff account status update failed:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to update staff account status"
    });
  }
};


// ASSIGN DOCTOR TO PATIENT
exports.assignDoctor = async (req, res) => {
  try {
    const { patientId, doctorId } = req.body;

    if (!patientId || !doctorId) {
      return res.status(400).json({
        success: false,
        message: "Patient ID and Doctor ID are required"
      });
    }

    if (
      !mongoose.Types.ObjectId.isValid(patientId) ||
      !mongoose.Types.ObjectId.isValid(doctorId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid patient or doctor ID"
      });
    }

    const patient = await User.findOne({
      _id: patientId,
      role: "PATIENT"
    });

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient not found"
      });
    }

    if (!patient.isActive) {
      return res.status(400).json({
        success: false,
        message: "Cannot assign a doctor to an inactive patient"
      });
    }

    const doctor = await User.findOne({
      _id: doctorId,
      role: "DOCTOR",
      isActive: true
    });

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Active doctor not found"
      });
    }

    patient.assignedDoctor = doctor._id;

    await patient.save();

    res.status(200).json({
      success: true,
      message: "Doctor assigned successfully",
      patient: {
        id: patient._id,
        fullName: patient.fullName,
        assignedDoctor: {
          id: doctor._id,
          fullName: doctor.fullName
        }
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
