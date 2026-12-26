const mongoose = require("mongoose");
const User = require("../models/User");
const Prescription = require("../models/Prescription");
const TreatmentPlan = require("../models/TreatmentPlan");

const prescriptionFields = [
  "treatmentPlanId",
  "prescriptionDate",
  "diagnosis",
  "medications",
  "notes",
  "status"
];

const getPrescriptionFields = (body) => {
  const source = body || {};
  return Object.fromEntries(
    prescriptionFields
      .filter((field) => Object.prototype.hasOwnProperty.call(source, field))
      .map((field) => [
        field,
        field === "treatmentPlanId" && source[field] === ""
          ? null
          : source[field]
      ])
  );
};

const findAssignedPatient = (patientId, doctorId) =>
  User.findOne({
    _id: patientId,
    role: "PATIENT",
    assignedDoctor: doctorId,
    isActive: true
  }).select("_id");

const validatePatient = async (req, res) => {
  const { patientId } = req.params;
  if (!mongoose.Types.ObjectId.isValid(patientId)) {
    res.status(400).json({ message: "Invalid patient ID." });
    return null;
  }

  const patient = await findAssignedPatient(patientId, req.user.id);
  if (!patient) {
    res.status(404).json({ message: "Assigned patient not found." });
    return null;
  }

  return patient;
};

const validateTreatmentPlan = async (treatmentPlanId, patientId, doctorId, res) => {
  if (treatmentPlanId === null || treatmentPlanId === undefined) return true;
  if (!mongoose.Types.ObjectId.isValid(treatmentPlanId)) {
    res.status(400).json({ message: "Invalid treatment plan ID." });
    return false;
  }

  const plan = await TreatmentPlan.findOne({
    _id: treatmentPlanId,
    patientId,
    doctorId
  }).select("_id");
  if (!plan) {
    res.status(404).json({ message: "Treatment plan not found." });
    return false;
  }

  return true;
};

const sendError = (res, error, message) => {
  if (
    error.name === "ValidationError" ||
    error.name === "CastError"
  ) {
    return res.status(400).json({ message: error.message });
  }

  console.error("Prescription request failed:", error);
  return res.status(500).json({ message });
};

exports.getPatientPrescriptions = async (req, res) => {
  try {
    const patient = await validatePatient(req, res);
    if (!patient) return;

    const prescriptions = await Prescription.find({
      patientId: patient._id,
      doctorId: req.user.id
    }).sort({ prescriptionDate: -1, createdAt: -1 });

    return res.status(200).json({ prescriptions });
  } catch (error) {
    return sendError(res, error, "Unable to load prescriptions.");
  }
};

exports.createPrescription = async (req, res) => {
  try {
    const patient = await validatePatient(req, res);
    if (!patient) return;

    const fields = getPrescriptionFields(req.body);
    const hasValidPlan = await validateTreatmentPlan(
      fields.treatmentPlanId,
      patient._id,
      req.user.id,
      res
    );
    if (!hasValidPlan) return;

    const prescription = await Prescription.create({
      ...fields,
      patientId: patient._id,
      doctorId: req.user.id
    });

    return res.status(201).json({
      message: "Prescription created successfully.",
      prescription
    });
  } catch (error) {
    return sendError(res, error, "Unable to create the prescription.");
  }
};

exports.updatePrescription = async (req, res) => {
  try {
    const { prescriptionId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(prescriptionId)) {
      return res.status(400).json({ message: "Invalid prescription ID." });
    }

    const patient = await validatePatient(req, res);
    if (!patient) return;

    const fields = getPrescriptionFields(req.body);
    const hasValidPlan = await validateTreatmentPlan(
      fields.treatmentPlanId,
      patient._id,
      req.user.id,
      res
    );
    if (!hasValidPlan) return;

    const prescription = await Prescription.findOne({
      _id: prescriptionId,
      patientId: patient._id,
      doctorId: req.user.id
    });
    if (!prescription) {
      return res.status(404).json({ message: "Prescription not found." });
    }

    Object.assign(prescription, fields);
    await prescription.save();

    return res.status(200).json({
      message: "Prescription updated successfully.",
      prescription
    });
  } catch (error) {
    return sendError(res, error, "Unable to update the prescription.");
  }
};

exports.deletePrescription = async (req, res) => {
  try {
    const { prescriptionId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(prescriptionId)) {
      return res.status(400).json({ message: "Invalid prescription ID." });
    }

    const patient = await validatePatient(req, res);
    if (!patient) return;

    const prescription = await Prescription.findOneAndDelete({
      _id: prescriptionId,
      patientId: patient._id,
      doctorId: req.user.id
    });
    if (!prescription) {
      return res.status(404).json({ message: "Prescription not found." });
    }

    return res.status(200).json({
      message: "Prescription deleted successfully."
    });
  } catch (error) {
    return sendError(res, error, "Unable to delete the prescription.");
  }
};

exports.getMyPrescriptions = async (req, res) => {
  try {
    const prescriptions = await Prescription.find({
      patientId: req.user.id,
      status: "Issued"
    })
      .populate("doctorId", "fullName")
      .sort({ prescriptionDate: -1, createdAt: -1 });

    return res.status(200).json({ prescriptions });
  } catch (error) {
    return sendError(res, error, "Unable to load your prescriptions.");
  }
};
