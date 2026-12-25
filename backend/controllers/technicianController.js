const mongoose = require("mongoose");
const FundusInvestigationRequest = require("../models/FundusInvestigationRequest");
const FundusScheduleSlot = require("../models/FundusScheduleSlot");
const {
  uploadFundusAttachment,
  deleteFundusAttachment
} = require("../services/cloudinaryService");

const SLOT_CAPACITY = 5;
const TIME_SLOTS = new Set(["08:00-10:00", "12:00-14:00", "15:00-17:00"]);

const parseDateOnly = (value) => {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return null;
  }

  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
    ? date
    : null;
};

const validateSchedule = (request, dateValue, timeSlot) => {
  const date = parseDateOnly(dateValue);
  if (!date || !TIME_SLOTS.has(timeSlot)) {
    return { error: "Select a valid examination date and time slot." };
  }

  const preferredDate = new Date(request.preferredExaminationDate);
  if (
    (request.dateCondition === "on" &&
      date.toISOString().slice(0, 10) !== preferredDate.toISOString().slice(0, 10)) ||
    (request.dateCondition === "before" && date > preferredDate)
  ) {
    return {
      error: request.dateCondition === "on"
        ? "This request must be scheduled on the doctor's specified date."
        : "This request must be scheduled on or before the doctor's specified date."
    };
  }

  return { date };
};

const findAssignedRequest = (requestId, technicianId) =>
  FundusInvestigationRequest.findOne({
    _id: requestId,
    technicianId
  });

const getOrCreateScheduleSlot = async (technicianId, date, timeSlot) => {
  try {
    return await FundusScheduleSlot.findOneAndUpdate(
      { technicianId, date, timeSlot },
      { $setOnInsert: { technicianId, date, timeSlot, requestIds: [] } },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
  } catch (error) {
    if (error.code !== 11000) throw error;
    return FundusScheduleSlot.findOne({ technicianId, date, timeSlot });
  }
};

const hasValidAttachmentSignature = (file) => {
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

const removeUploadedFundusFiles = async (attachments) => {
  const results = await Promise.allSettled(
    attachments.map(deleteFundusAttachment)
  );
  results.forEach((result) => {
    if (result.status === "rejected") {
      console.error("Unable to remove unlinked Fundus attachment:", result.reason);
    }
  });
};

exports.getMyFundusRequests = async (req, res) => {
  try {
    const requests = await FundusInvestigationRequest.find({
      technicianId: req.user.id
    })
      .populate("patientId", "fullName patientCode")
      .populate("doctorId", "fullName")
      .populate("attachments.uploadedBy", "fullName")
      .sort({ createdAt: -1 });

    return res.status(200).json({ requests });
  } catch (error) {
    console.error("Technician Fundus request retrieval failed:", error);
    return res.status(500).json({
      message: "Unable to load your assigned Fundus requests."
    });
  }
};

exports.uploadMyFundusAttachments = async (req, res) => {
  const uploadedAttachments = [];

  try {
    const { requestId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(requestId)) {
      return res.status(400).json({ message: "Invalid Fundus request ID." });
    }
    if (!Array.isArray(req.files) || req.files.length === 0) {
      return res.status(400).json({ message: "Select at least one file to upload." });
    }
    if (req.files.some((file) => !hasValidAttachmentSignature(file))) {
      return res.status(400).json({
        message: "Uploaded file content must match its PDF or image type."
      });
    }

    const request = await FundusInvestigationRequest.findOne({
      _id: requestId,
      technicianId: req.user.id
    }).select("_id testId");

    if (!request) {
      return res.status(404).json({
        message: "Assigned Fundus request not found."
      });
    }

    for (const file of req.files) {
      const uploaded = await uploadFundusAttachment(file, request.testId);
      uploadedAttachments.push({
        ...uploaded,
        fileName: file.originalname
          .replace(/[\\/]/g, "_")
          .replace(/[\u0000-\u001f\u007f]/g, "")
          .slice(0, 255) || "attachment",
        mimeType: file.mimetype,
        uploadedBy: req.user.id
      });
    }

    const updatedRequest = await FundusInvestigationRequest.findOneAndUpdate(
      {
        _id: request._id,
        technicianId: req.user.id
      },
      { $push: { attachments: { $each: uploadedAttachments } } },
      { new: true, runValidators: true }
    ).select("attachments");

    if (!updatedRequest) {
      await removeUploadedFundusFiles(uploadedAttachments);
      return res.status(404).json({
        message: "Assigned Fundus request not found."
      });
    }

    await updatedRequest.populate("attachments.uploadedBy", "fullName");
    const uploadedPublicIds = new Set(
      uploadedAttachments.map((attachment) => attachment.publicId)
    );

    return res.status(201).json({
      message: "Fundus files uploaded successfully.",
      attachments: updatedRequest.attachments.filter((attachment) =>
        uploadedPublicIds.has(attachment.publicId)
      )
    });
  } catch (error) {
    await removeUploadedFundusFiles(uploadedAttachments);
    console.error("Fundus attachment upload failed:", error);
    return res.status(500).json({
      message: "Unable to upload Fundus files."
    });
  }
};

exports.deleteMyFundusAttachment = async (req, res) => {
  try {
    const { requestId, attachmentId } = req.params;
    if (
      !mongoose.Types.ObjectId.isValid(requestId) ||
      !mongoose.Types.ObjectId.isValid(attachmentId)
    ) {
      return res.status(400).json({
        message: "Invalid Fundus request or attachment ID."
      });
    }

    const request = await FundusInvestigationRequest.findOne({
      _id: requestId,
      technicianId: req.user.id
    });
    if (!request) {
      return res.status(404).json({
        message: "Assigned Fundus request not found."
      });
    }

    const attachment = request.attachments.id(attachmentId);
    if (!attachment) {
      return res.status(404).json({ message: "Fundus attachment not found." });
    }
    if (String(attachment.uploadedBy) !== String(req.user.id)) {
      return res.status(403).json({
        message: "You can only remove files that you uploaded."
      });
    }

    try {
      const result = await deleteFundusAttachment(attachment);
      if (!["ok", "not found"].includes(result.result)) {
        throw new Error(`Cloudinary deletion returned ${result.result}`);
      }
    } catch (error) {
      console.error("Fundus attachment Cloudinary deletion failed:", error);
      return res.status(502).json({
        message: "Unable to delete the uploaded file from storage."
      });
    }

    const updateResult = await FundusInvestigationRequest.updateOne(
      {
        _id: requestId,
        technicianId: req.user.id,
        "attachments._id": attachmentId,
        "attachments.uploadedBy": req.user.id
      },
      { $pull: { attachments: { _id: attachmentId } } }
    );
    if (updateResult.matchedCount === 0) {
      return res.status(404).json({ message: "Fundus attachment not found." });
    }

    return res.status(200).json({
      message: "Fundus file deleted successfully.",
      attachmentId
    });
  } catch (error) {
    console.error("Fundus attachment deletion failed:", error);
    return res.status(500).json({
      message: "Unable to delete the Fundus file."
    });
  }
};

exports.checkFundusAvailability = async (req, res) => {
  try {
    const { requestId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(requestId)) {
      return res.status(400).json({ message: "Invalid Fundus request ID." });
    }

    const request = await findAssignedRequest(requestId, req.user.id);
    if (!request) {
      return res.status(404).json({
        message: "Assigned Fundus request not found."
      });
    }
    if (request.status !== "requested") {
      return res.status(409).json({
        message: "This Fundus request has already been scheduled."
      });
    }

    const validation = validateSchedule(
      request,
      req.body.date,
      req.body.timeSlot
    );
    if (validation.error) {
      return res.status(400).json({ message: validation.error });
    }

    const slot = await FundusScheduleSlot.findOne({
      technicianId: req.user.id,
      date: validation.date,
      timeSlot: req.body.timeSlot
    }).select("requestIds");
    const occupied = slot?.requestIds.length || 0;
    const available = occupied < SLOT_CAPACITY;

    return res.status(200).json({
      available,
      occupied,
      capacity: SLOT_CAPACITY,
      message: available
        ? `${SLOT_CAPACITY - occupied} of ${SLOT_CAPACITY} places remain in this slot.`
        : "This time slot is full. Choose another date or time slot."
    });
  } catch (error) {
    console.error("Fundus availability check failed:", error);
    return res.status(500).json({
      message: "Unable to check Fundus schedule availability."
    });
  }
};

exports.scheduleFundusRequest = async (req, res) => {
  try {
    const { requestId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(requestId)) {
      return res.status(400).json({ message: "Invalid Fundus request ID." });
    }

    const request = await findAssignedRequest(requestId, req.user.id);
    if (!request) {
      return res.status(404).json({
        message: "Assigned Fundus request not found."
      });
    }
    if (request.status !== "requested") {
      return res.status(409).json({
        message: "This Fundus request has already been scheduled."
      });
    }

    const validation = validateSchedule(
      request,
      req.body.date,
      req.body.timeSlot
    );
    if (validation.error) {
      return res.status(400).json({ message: validation.error });
    }

    await getOrCreateScheduleSlot(
      req.user.id,
      validation.date,
      req.body.timeSlot
    );

    const reservedSlot = await FundusScheduleSlot.findOneAndUpdate(
      {
        technicianId: req.user.id,
        date: validation.date,
        timeSlot: req.body.timeSlot,
        requestIds: { $ne: request._id },
        $expr: {
          $lt: [{ $size: "$requestIds" }, SLOT_CAPACITY]
        }
      },
      { $addToSet: { requestIds: request._id } },
      { new: true }
    );

    if (!reservedSlot) {
      return res.status(409).json({
        message: "This time slot is full. Choose another date or time slot."
      });
    }

    let scheduledRequest;
    try {
      scheduledRequest = await FundusInvestigationRequest.findOneAndUpdate(
        {
          _id: request._id,
          technicianId: req.user.id,
          status: "requested"
        },
        {
          $set: {
            scheduledDate: validation.date,
            timeSlot: req.body.timeSlot,
            status: "scheduled"
          }
        },
        { new: true, runValidators: true }
      );
    } catch (error) {
      await FundusScheduleSlot.updateOne(
        { _id: reservedSlot._id },
        { $pull: { requestIds: request._id } }
      );
      throw error;
    }

    if (!scheduledRequest) {
      await FundusScheduleSlot.updateOne(
        { _id: reservedSlot._id },
        { $pull: { requestIds: request._id } }
      );
      return res.status(409).json({
        message: "This request was already scheduled. Refresh the request list."
      });
    }

    return res.status(200).json({
      message: "Fundus examination scheduled successfully.",
      request: scheduledRequest
    });
  } catch (error) {
    console.error("Fundus request scheduling failed:", error);
    return res.status(500).json({
      message: "Unable to schedule the Fundus request."
    });
  }
};
