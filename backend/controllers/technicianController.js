const FundusInvestigationRequest = require("../models/FundusInvestigationRequest");

exports.getMyFundusRequests = async (req, res) => {
  try {
    const requests = await FundusInvestigationRequest.find({
      technicianId: req.user.id
    })
      .populate("patientId", "fullName patientCode")
      .populate("doctorId", "fullName")
      .sort({ createdAt: -1 });

    return res.status(200).json({ requests });
  } catch (error) {
    console.error("Technician Fundus request retrieval failed:", error);
    return res.status(500).json({
      message: "Unable to load your assigned Fundus requests."
    });
  }
};
