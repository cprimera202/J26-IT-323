const mongoose = require("mongoose");
const User = require("../models/User");
const FundusInvestigationRequest = require("../models/FundusInvestigationRequest");
const { getNextFundusTestId } = require("../services/laboratoryInvestigationService");

const IMAGING_UNIT = "Retinal Imaging Unit";

const findAssignedPatient = (patientId, doctorId) =>
  User.findOne({
    _id: patientId,
    role: "PATIENT",
    assignedDoctor: doctorId,
    isActive: true
  }).select("_id");

exports.getImagingTechnicians = async (req, res) => {
  try {
    const technicians = await User.find({
      role: "TECHNICIAN",
      department: IMAGING_UNIT,
      isActive: true
    })
      .select("fullName employeeId department")
      .sort({ fullName: 1 });

    return res.status(200).json({ technicians });
  } catch (error) {
    console.error("Fundus technician retrieval failed:", error);
    return res.status(500).json({
      message: "Unable to load imaging unit technicians."
    });
  }
};

exports.getPatientFundusRequests = async (req, res) => {
  try {
    const { patientId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(patientId)) {
      return res.status(400).json({ message: "Invalid patient ID." });
    }

    const patient = await findAssignedPatient(patientId, req.user.id);
    if (!patient) {
      return res.status(404).json({
        message: "Assigned patient not found."
      });
    }

    const requests = await FundusInvestigationRequest.find({
      patientId,
      doctorId: req.user.id
    })
      .populate("technicianId", "fullName employeeId department")
      .populate("attachments.uploadedBy", "fullName")
      .sort({ createdAt: -1 });

    return res.status(200).json({ requests });
  } catch (error) {
    console.error("Fundus request retrieval failed:", error);
    return res.status(500).json({
      message: "Unable to load Fundus requests."
    });
  }
};

exports.getMyFundusRequests = async (req, res) => {
  try {
    const requests = await FundusInvestigationRequest.find({
      patientId: req.user.id
    })
      .populate("doctorId", "fullName")
      .populate("technicianId", "fullName employeeId department")
      .populate("attachments.uploadedBy", "fullName")
      .sort({ createdAt: -1 });

    return res.status(200).json({ requests });
  } catch (error) {
    console.error("Patient Fundus request retrieval failed:", error);
    return res.status(500).json({
      message: "Unable to load your Fundus requests."
    });
  }
};

exports.createPatientFundusRequest = async (req, res) => {
  try {
    const { patientId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(patientId)) {
      return res.status(400).json({ message: "Invalid patient ID." });
    }

    const patient = await findAssignedPatient(patientId, req.user.id);
    if (!patient) {
      return res.status(404).json({
        message: "Assigned patient not found."
      });
    }

    const {
      eye,
      photographyType,
      indication,
      dilation,
      priority,
      dateCondition,
      preferredExaminationDate,
      labTechnician,
      notes
    } = req.body;

    const validDateFormat =
      typeof preferredExaminationDate === "string" &&
      /^\d{4}-\d{2}-\d{2}$/.test(preferredExaminationDate);
    const examinationDate = validDateFormat
      ? new Date(`${preferredExaminationDate}T00:00:00.000Z`)
      : null;
    if (
      !examinationDate ||
      Number.isNaN(examinationDate.getTime()) ||
      examinationDate.toISOString().slice(0, 10) !== preferredExaminationDate
    ) {
      return res.status(400).json({
        message: "Please provide a valid examination date."
      });
    }

    if (
      !["Right Eye (OD)", "Both", "Left Eye (OS)"].includes(eye) ||
      ![
        "Color Fundus Photography",
        "Red-Free Photography",
        "Widefield Fundus Photography"
      ].includes(photographyType) ||
      ![
        "DR Screening",
        "DR Severity Grading",
        "Diabetic Retinopathy Follow-up",
        "Suspected Retinal Abnormality",
        "Other"
      ].includes(indication) ||
      !["As Required", "Dilated", "Non-dilated"].includes(dilation) ||
      !["Routine", "Urgent", "Emergency"].includes(priority) ||
      !["before", "on"].includes(dateCondition) ||
      (notes !== undefined && (typeof notes !== "string" || notes.length > 500))
    ) {
      return res.status(400).json({
        message: "Please check the Fundus request details and try again."
      });
    }

    let technicianId = null;
    if (labTechnician) {
      if (!mongoose.Types.ObjectId.isValid(labTechnician)) {
        return res.status(400).json({
          message: "Please select a valid imaging unit technician."
        });
      }

      const technician = await User.findOne({
        _id: labTechnician,
        role: "TECHNICIAN",
        department: IMAGING_UNIT,
        isActive: true
      }).select("_id");

      if (!technician) {
        return res.status(400).json({
          message: "Selected technician is not an active imaging unit technician."
        });
      }
      technicianId = technician._id;
    }

    const testId = await getNextFundusTestId();
    const request = await FundusInvestigationRequest.create({
      testId,
      patientId,
      doctorId: req.user.id,
      technicianId,
      eye,
      photographyType,
      indication,
      dilation,
      priority,
      dateCondition,
      preferredExaminationDate: examinationDate,
      notes: notes || ""
    });

    await request.populate("technicianId", "fullName employeeId department");

    return res.status(201).json({
      message: "Fundus photography request submitted successfully.",
      request
    });
  } catch (error) {
    console.error("Fundus request creation failed:", error);
    return res.status(500).json({
      message: "Unable to submit the Fundus photography request."
    });
  }
};
