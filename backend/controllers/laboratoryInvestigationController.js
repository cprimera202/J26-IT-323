const mongoose = require("mongoose");
const User = require("../models/User");
const LaboratoryInvestigationRequest = require("../models/LaboratoryInvestigationRequest");
const { getNextLaboratoryTestId } = require("../services/laboratoryInvestigationService");
const {
  uploadLaboratoryAttachment,
  deleteLaboratoryAttachment
} = require("../services/cloudinaryService");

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

const findAssignedPatient = (patientId, doctorId) =>
  User.findOne({
    _id: patientId,
    role: "PATIENT",
    assignedDoctor: doctorId,
    isActive: true
  }).select("_id");

const hasValidFileSignature = (file) => {
  const buffer = file.buffer;

  if (file.mimetype === "application/pdf") {
    return buffer.subarray(0, 5).toString() === "%PDF-";
  }
  if (file.mimetype === "image/jpeg") {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (file.mimetype === "image/png") {
    return buffer.subarray(0, 8).toString("hex") === "89504e470d0a1a0a";
  }
  if (file.mimetype === "image/webp") {
    return (
      buffer.subarray(0, 4).toString() === "RIFF" &&
      buffer.subarray(8, 12).toString() === "WEBP"
    );
  }
  return false;
};

exports.getPatientLaboratoryInvestigationRequests = async (req, res) => {
  try {
    const { patientId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(patientId)) {
      return res.status(400).json({ message: "Invalid patient ID" });
    }

    const patient = await findAssignedPatient(patientId, req.user.id);
    if (!patient) {
      return res.status(404).json({ message: "Assigned patient not found" });
    }

    const requests = await LaboratoryInvestigationRequest.find({ patientId })
      .sort({ investigationDate: -1, requestedAt: -1 });

    return res.status(200).json({
      count: requests.length,
      requests
    });
  } catch (error) {
    console.error("Laboratory investigation request retrieval failed:", error);
    return res.status(500).json({
      message: "Unable to load laboratory investigation requests"
    });
  }
};

exports.getMyLaboratoryInvestigationRequests = async (req, res) => {
  try {
    const requests = await LaboratoryInvestigationRequest.find({
      patientId: req.user.id
    }).sort({ investigationDate: -1, requestedAt: -1 });

    return res.status(200).json({
      count: requests.length,
      requests
    });
  } catch (error) {
    console.error("Patient laboratory investigation retrieval failed:", error);
    return res.status(500).json({
      message: "Unable to load your laboratory investigations"
    });
  }
};

exports.uploadMyLaboratoryInvestigationAttachments = async (req, res) => {
  const uploadedAttachments = [];

  try {
    const { requestId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(requestId)) {
      return res.status(400).json({ message: "Invalid laboratory request ID" });
    }
    if (!Array.isArray(req.files) || req.files.length === 0) {
      return res.status(400).json({ message: "Select at least one file to upload" });
    }
    if (req.files.some((file) => !hasValidFileSignature(file))) {
      return res.status(400).json({
        message: "Uploaded file content must match its PDF or image type"
      });
    }

    const request = await LaboratoryInvestigationRequest.findOne({
      _id: requestId,
      patientId: req.user.id
    }).select("_id testId");

    if (!request) {
      return res.status(404).json({
        message: "Laboratory investigation request not found"
      });
    }

    const sender = await User.findOne({
      _id: req.user.id,
      role: "PATIENT",
      isActive: true
    }).select("fullName");
    if (!sender) {
      return res.status(401).json({ message: "Active patient account not found" });
    }

    for (const file of req.files) {
      const uploaded = await uploadLaboratoryAttachment(file, request.testId);
      uploadedAttachments.push({
        ...uploaded,
        fileName: file.originalname
          .replace(/[\\/]/g, "_")
          .replace(/[\u0000-\u001f\u007f]/g, "")
          .slice(0, 255) || "attachment",
        mimeType: file.mimetype,
        senderName: sender.fullName
      });
    }

    const updatedRequest = await LaboratoryInvestigationRequest.findOneAndUpdate(
      {
        _id: request._id,
        patientId: req.user.id
      },
      { $push: { attachments: { $each: uploadedAttachments } } },
      { new: true, runValidators: true }
    ).select("attachments");

    if (!updatedRequest) {
      const cleanupResults = await Promise.allSettled(
        uploadedAttachments.map(deleteLaboratoryAttachment)
      );
      cleanupResults.forEach((result) => {
        if (result.status === "rejected") {
          console.error("Unable to remove unlinked laboratory attachment:", result.reason);
        }
      });
      return res.status(404).json({
        message: "Laboratory investigation request not found"
      });
    }

    return res.status(201).json({
      message: "Laboratory files uploaded successfully",
      attachments: updatedRequest.attachments.filter((attachment) =>
        uploadedAttachments.some(
          (uploadedAttachment) =>
            uploadedAttachment.publicId === attachment.publicId
        )
      )
    });
  } catch (error) {
    const cleanupResults = await Promise.allSettled(
      uploadedAttachments.map(deleteLaboratoryAttachment)
    );
    cleanupResults.forEach((result) => {
      if (result.status === "rejected") {
        console.error("Unable to remove failed laboratory attachment upload:", result.reason);
      }
    });
    console.error("Laboratory attachment upload failed:", error);
    return res.status(500).json({
      message: "Unable to upload laboratory files"
    });
  }
};

exports.deleteMyLaboratoryInvestigationAttachment = async (req, res) => {
  try {
    const { requestId, attachmentId } = req.params;
    if (
      !mongoose.Types.ObjectId.isValid(requestId) ||
      !mongoose.Types.ObjectId.isValid(attachmentId)
    ) {
      return res.status(400).json({ message: "Invalid request or attachment ID" });
    }

    const request = await LaboratoryInvestigationRequest.findOne({
      _id: requestId,
      patientId: req.user.id
    });
    if (!request) {
      return res.status(404).json({
        message: "Laboratory investigation request not found"
      });
    }

    const attachment = request.attachments.id(attachmentId);
    if (!attachment) {
      return res.status(404).json({ message: "Attachment not found" });
    }

    try {
      const result = await deleteLaboratoryAttachment(attachment);
      if (!["ok", "not found"].includes(result.result)) {
        throw new Error(`Cloudinary deletion returned ${result.result}`);
      }
    } catch (error) {
      console.error("Laboratory attachment Cloudinary deletion failed:", error);
      return res.status(502).json({
        message: "Unable to delete the uploaded file from storage"
      });
    }

    const updateResult = await LaboratoryInvestigationRequest.updateOne(
      {
        _id: requestId,
        patientId: req.user.id,
        "attachments._id": attachmentId
      },
      { $pull: { attachments: { _id: attachmentId } } }
    );
    if (updateResult.matchedCount === 0) {
      return res.status(404).json({ message: "Attachment not found" });
    }

    return res.status(200).json({
      message: "Uploaded file deleted successfully",
      attachmentId
    });
  } catch (error) {
    console.error("Laboratory attachment deletion failed:", error);
    return res.status(500).json({
      message: "Unable to delete the uploaded file"
    });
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
      findAssignedPatient(patientId, req.user.id),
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
    const testId = await getNextLaboratoryTestId();

    const request = await LaboratoryInvestigationRequest.create({
      testId,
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
