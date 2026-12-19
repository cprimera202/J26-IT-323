const mongoose = require("mongoose");
const User = require("../models/User");
const LaboratoryInvestigationRequest = require("../models/LaboratoryInvestigationRequest");

const investigationCatalog = {
  FBS: {
    name: "Fasting Blood Sugar (FBS)",
    category: "Diabetes Monitoring",
    unit: "mg/dL"
  },
  RBS: {
    name: "Random Blood Sugar (RBS)",
    category: "Diabetes Monitoring",
    unit: "mg/dL"
  },
  HbA1c: {
    name: "HbA1c",
    category: "Diabetes Monitoring",
    unit: "%"
  },
  PPBS: {
    name: "Postprandial Blood Sugar (PPBS)",
    category: "Diabetes Monitoring",
    unit: "mg/dL"
  },
  CREATININE: {
    name: "Serum Creatinine",
    category: "Kidney Function",
    unit: "mg/dL"
  },
  EGFR: {
    name: "Estimated GFR (eGFR)",
    category: "Kidney Function",
    unit: "mL/min/1.73m²"
  },
  UACR: {
    name: "Urine Albumin Creatinine Ratio (UACR)",
    category: "Kidney Function",
    unit: "mg/g"
  },
  LIPID: {
    name: "Lipid Profile",
    category: "Lipid Profile",
    unit: "Multiple values"
  }
};

exports.createLaboratoryInvestigationRequest = async (req, res) => {
  try {
    const { patientId } = req.params;
    const { investigationDate, investigationIds, notes = "" } = req.body || {};

    if (!mongoose.Types.ObjectId.isValid(patientId)) {
      return res.status(400).json({ message: "Invalid patient ID" });
    }

    const parsedInvestigationDate =
      typeof investigationDate === "string" &&
      /^\d{4}-\d{2}-\d{2}$/.test(investigationDate)
        ? new Date(`${investigationDate}T00:00:00.000Z`)
        : null;
    if (
      !parsedInvestigationDate ||
      Number.isNaN(parsedInvestigationDate.getTime()) ||
      parsedInvestigationDate.toISOString().slice(0, 10) !== investigationDate
    ) {
      return res.status(400).json({
        message: "A valid investigation date is required"
      });
    }

    if (
      !Array.isArray(investigationIds) ||
      investigationIds.length === 0 ||
      investigationIds.some(
        (id) => typeof id !== "string" || !investigationCatalog[id]
      ) ||
      new Set(investigationIds).size !== investigationIds.length
    ) {
      return res.status(400).json({
        message: "Select one or more valid investigations"
      });
    }

    if (typeof notes !== "string" || notes.length > 2000) {
      return res.status(400).json({
        message: "Notes must be 2000 characters or fewer"
      });
    }

    const [patient, doctor] = await Promise.all([
      User.findOne({
        _id: patientId,
        role: "PATIENT",
        assignedDoctor: req.user.id,
        isActive: true
      }).select("_id"),
      User.findOne({
        _id: req.user.id,
        role: "DOCTOR",
        isActive: true
      }).select("fullName")
    ]);

    if (!patient) {
      return res.status(404).json({ message: "Assigned patient not found" });
    }
    if (!doctor) {
      return res.status(401).json({ message: "Active doctor account not found" });
    }

    const investigations = investigationIds.map((id) => ({
      id,
      ...investigationCatalog[id]
    }));

    const request = await LaboratoryInvestigationRequest.create({
      patientId: patient._id,
      doctorId: doctor._id,
      doctorName: doctor.fullName,
      investigationDate: parsedInvestigationDate,
      investigations,
      notes: notes.trim()
    });

    return res.status(201).json({
      message: "Laboratory investigation request saved successfully",
      request
    });
  } catch (error) {
    console.error("Laboratory investigation request creation failed:", error);
    return res.status(500).json({
      message: "Unable to save laboratory investigation request"
    });
  }
};
