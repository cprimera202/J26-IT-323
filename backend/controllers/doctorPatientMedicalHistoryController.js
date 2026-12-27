const mongoose = require("mongoose");
const User = require("../models/User");
const DoctorPatientMedicalHistory = require("../models/DoctorPatientMedicalHistory");
const {
  uploadMedicalHistoryDocument,
  deleteMedicalHistoryDocument,
  getMedicalHistoryDocumentUrl
} = require("../services/cloudinaryService");

const repeatableSections = new Set([
  "Family Medical History",
  "Previous Eye Diseases",
  "Allergies",
  "Previous Surgeries",
  "Current Medical Conditions",
  "Previous Treatment Plans"
]);

const sectionFields = {
  "Diabetes History": [
    "Diabetes Type",
    "Diagnosed Date",
    "Duration",
    "Current Status",
    "Medication",
    "Additional Details"
  ],
  Hypertension: [
    "Has Hypertension?",
    "Diagnosed Date",
    "Blood Pressure",
    "Current Status",
    "Medication",
    "Additional Details"
  ],
  "Genetic Diseases": [
    "Disease Name",
    "Relationship",
    "Diagnosis Details"
  ],
  "Family Medical History": [
    "Family Member",
    "Medical Condition",
    "Details"
  ],
  "Previous Eye Diseases": [
    "Eye Condition",
    "Affected Eye",
    "Diagnosed Date",
    "Previous Treatment",
    "Details"
  ],
  Allergies: [
    "Allergy Name",
    "Allergy Type",
    "Reaction",
    "Severity"
  ],
  "Previous Surgeries": [
    "Surgery Name",
    "Surgery Date",
    "Hospital",
    "Affected Eye",
    "Surgeon Name",
    "Details"
  ],
  "Current Medical Conditions": [
    "Condition Name",
    "Diagnosed Date",
    "Current Status",
    "Current Treatment",
    "Details"
  ],
  "Previous Treatment Plans": [
    "Treatment Name",
    "Affected Eye",
    "Start Date",
    "End Date",
    "Treatment Outcome",
    "Details"
  ],
  "Important Documents": [
    "Document Name",
    "Document Type",
    "Document Date",
    "Description"
  ],
  "Doctor Notes": [
    "Note Title",
    "Note Date",
    "Doctor Name",
    "Clinical Notes",
    "Recommendations"
  ]
};

const normalizeSections = (value) => {
  let sections;
  try {
    sections = JSON.parse(value);
  } catch {
    throw new Error("Medical history details must be valid JSON.");
  }

  if (!sections || typeof sections !== "object" || Array.isArray(sections)) {
    throw new Error("Medical history details must be an object.");
  }

  const normalized = {};
  for (const [section, fields] of Object.entries(sections)) {
    if (!Object.prototype.hasOwnProperty.call(sectionFields, section)) {
      throw new Error(`Unknown medical history section: ${section}.`);
    }

    const allowedFields = sectionFields[section];
    const entries = repeatableSections.has(section)
      ? (Array.isArray(fields) ? fields : [fields])
      : [fields];
    const normalizedEntries = entries.map((entry) => {
      if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
        throw new Error(`Details for ${section} must be an object.`);
      }

      for (const field of Object.keys(entry)) {
        if (!allowedFields.includes(field)) {
          throw new Error(`Unknown field "${field}" in ${section}.`);
        }
      }

      const normalizedEntry = {};
      for (const field of allowedFields) {
        const fieldValue = entry[field] ?? "";
        if (typeof fieldValue !== "string" || fieldValue.length > 5000) {
          throw new Error(`${section}: ${field} must be text no longer than 5000 characters.`);
        }
        normalizedEntry[field] = fieldValue;
      }
      return normalizedEntry;
    });

    normalized[section] = repeatableSections.has(section)
      ? normalizedEntries
      : normalizedEntries[0];
  }

  return normalized;
};

const formatSections = (sections) =>
  Object.fromEntries(
    Object.entries(sections || {}).map(([section, value]) => [
      section,
      repeatableSections.has(section) && !Array.isArray(value)
        ? [value]
        : value
    ])
  );

const findAssignedPatient = async (req, res) => {
  const { patientId } = req.params;
  if (!mongoose.Types.ObjectId.isValid(patientId)) {
    res.status(400).json({ success: false, message: "Invalid patient ID." });
    return null;
  }

  const patient = await User.findOne({
    _id: patientId,
    role: "PATIENT",
    assignedDoctor: req.user.id,
    isActive: true
  }).select("_id");

  if (!patient) {
    res.status(404).json({
      success: false,
      message: "Patient not found or not assigned to your care."
    });
    return null;
  }

  return patient;
};

const formatHistory = (history) => ({
  _id: history._id,
  sections: formatSections(history.sections),
  documents: history.documents.map((document) => ({
    _id: document._id,
    fileName: document.fileName,
    mimetype: document.mimetype,
    bytes: document.bytes,
    url: getMedicalHistoryDocumentUrl(document.publicId),
    createdAt: document.createdAt
  })),
  updatedAt: history.updatedAt
});

exports.getPatientMedicalHistory = async (req, res) => {
  try {
    const patient = await findAssignedPatient(req, res);
    if (!patient) return;

    const history = await DoctorPatientMedicalHistory.findOne({
      patientId: patient._id
    });

    return res.status(200).json({
      success: true,
      medicalHistory: history ? formatHistory(history) : null
    });
  } catch (error) {
    console.error("Get doctor patient medical history failed:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to load patient medical history."
    });
  }
};

exports.savePatientMedicalHistory = async (req, res) => {
  const uploadedDocuments = [];

  try {
    const patient = await findAssignedPatient(req, res);
    if (!patient) return;

    let sections;
    try {
      sections = normalizeSections(req.body.sections);
    } catch (error) {
      return res.status(400).json({ success: false, message: error.message });
    }

    for (const file of req.files || []) {
      uploadedDocuments.push(await uploadMedicalHistoryDocument(file));
    }

    const history = await DoctorPatientMedicalHistory.findOneAndUpdate(
      { patientId: patient._id },
      {
        $set: {
          doctorId: req.user.id,
          sections
        },
        ...(uploadedDocuments.length > 0
          ? { $push: { documents: { $each: uploadedDocuments } } }
          : {})
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true
      }
    );

    return res.status(200).json({
      success: true,
      message: "Patient medical history saved successfully.",
      medicalHistory: formatHistory(history)
    });
  } catch (error) {
    for (const document of uploadedDocuments) {
      try {
        await deleteMedicalHistoryDocument(document);
      } catch (cleanupError) {
        console.error("Medical history document cleanup failed:", cleanupError);
      }
    }

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Medical history was updated at the same time. Reload and try again."
      });
    }

    console.error("Save doctor patient medical history failed:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to save patient medical history."
    });
  }
};
