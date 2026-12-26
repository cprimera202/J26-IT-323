const mongoose = require("mongoose");
const User = require("../models/User");
const TreatmentPlan = require("../models/TreatmentPlan");

const planFields = [
  "title",
  "startDate",
  "affectedEye",
  "treatmentType",
  "treatmentDescription",
  "monitoringMethods",
  "nextMonitoringDate",
  "monitoringInstructions",
  "doctorEvaluation",
  "treatmentGoals",
  "status"
];

const findAssignedPatient = (patientId, doctorId) =>
  User.findOne({
    _id: patientId,
    role: "PATIENT",
    assignedDoctor: doctorId,
    isActive: true
  }).select("_id");

const getPlanFields = (body) =>
  Object.fromEntries(
    planFields
      .filter((field) =>
        Object.prototype.hasOwnProperty.call(body || {}, field)
      )
      .map((field) => [field, body[field]])
  );

const sendValidationError = (
  res,
  error,
  fallbackMessage = "Unable to save the treatment plan."
) => {
  if (error.name === "ValidationError" || error.name === "CastError") {
    return res.status(400).json({
      message: error.message
    });
  }

  console.error("Treatment plan request failed:", error);
  return res.status(500).json({
    message: fallbackMessage
  });
};

const validateIdsAndPatient = async (req, res) => {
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

exports.getPatientTreatmentPlans = async (req, res) => {
  try {
    const patient = await validateIdsAndPatient(req, res);
    if (!patient) return;

    const plans = await TreatmentPlan.find({
      patientId: patient._id,
      doctorId: req.user.id
    }).sort({ createdAt: -1 });

    return res.status(200).json({ plans });
  } catch (error) {
    return sendValidationError(res, error, "Unable to load treatment plans.");
  }
};

exports.getMyTreatmentPlans = async (req, res) => {
  try {
    const plans = await TreatmentPlan.find({
      patientId: req.user.id
    })
      .populate("doctorId", "fullName")
      .sort({ createdAt: -1 });

    return res.status(200).json({ plans });
  } catch (error) {
    return sendValidationError(res, error, "Unable to load your treatment plans.");
  }
};

exports.createTreatmentPlan = async (req, res) => {
  try {
    const patient = await validateIdsAndPatient(req, res);
    if (!patient) return;

    const plan = await TreatmentPlan.create({
      ...getPlanFields(req.body),
      patientId: patient._id,
      doctorId: req.user.id
    });

    return res.status(201).json({
      message: "Treatment plan created successfully.",
      plan
    });
  } catch (error) {
    return sendValidationError(res, error);
  }
};

exports.updateTreatmentPlan = async (req, res) => {
  try {
    const { planId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(planId)) {
      return res.status(400).json({ message: "Invalid treatment plan ID." });
    }

    const patient = await validateIdsAndPatient(req, res);
    if (!patient) return;

    const plan = await TreatmentPlan.findOne({
      _id: planId,
      patientId: patient._id,
      doctorId: req.user.id
    });
    if (!plan) {
      return res.status(404).json({ message: "Treatment plan not found." });
    }

    Object.assign(plan, getPlanFields(req.body));
    await plan.save();

    return res.status(200).json({
      message: "Treatment plan updated successfully.",
      plan
    });
  } catch (error) {
    return sendValidationError(res, error);
  }
};

exports.deleteTreatmentPlan = async (req, res) => {
  try {
    const { planId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(planId)) {
      return res.status(400).json({ message: "Invalid treatment plan ID." });
    }

    const patient = await validateIdsAndPatient(req, res);
    if (!patient) return;

    const plan = await TreatmentPlan.findOneAndDelete({
      _id: planId,
      patientId: patient._id,
      doctorId: req.user.id
    });
    if (!plan) {
      return res.status(404).json({ message: "Treatment plan not found." });
    }

    return res.status(200).json({
      message: "Treatment plan deleted successfully."
    });
  } catch (error) {
    return sendValidationError(res, error);
  }
};
