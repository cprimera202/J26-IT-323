
const User = require("../models/User");
const { ensurePatientCodes } = require("../services/patientCodeService");

// GET MY ASSIGNED PATIENTS
exports.getMyPatients = async (req, res) => {
  try {
    const patientQuery = {
      role: "PATIENT",
      assignedDoctor: req.user.id,
      isActive: true
    };

    await ensurePatientCodes(patientQuery);

    const patients = await User.find(patientQuery)
      .select("patientCode fullName nic email phone dateOfBirth address sex createdAt")
      .sort({ fullName: 1 });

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
