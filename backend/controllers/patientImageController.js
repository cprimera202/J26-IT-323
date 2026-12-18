const mongoose = require("mongoose");
const User = require("../models/User");
const PatientImageSet = require("../models/PatientImageSet");
const cloudinary = require("../config/cloudinary");

// Helper: Upload image buffer to Cloudinary
const uploadToCloudinary = (file) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "diabetic-retinopathy/patient-image-sets",
        resource_type: "image"
      },
      (error, result) => {
        if (error) return reject(error);

        resolve({
          url: result.secure_url,
          publicId: result.public_id
        });
      }
    );

    stream.end(file.buffer);
  });
};

// Helper: Delete uploaded Cloudinary images
const deleteCloudinaryImages = async (images) => {
  await Promise.allSettled(
    images.map((image) =>
      cloudinary.uploader.destroy(image.publicId)
    )
  );
};

// GET ACTIVE PATIENTS FOR TECHNICIAN
exports.getPatients = async (req, res) => {
  try {
    const patients = await User.find({
      role: "PATIENT",
      isActive: true
    })
      .select("fullName email phone assignedDoctor")
      .populate("assignedDoctor", "fullName email")
      .sort({ fullName: 1 });

    return res.status(200).json({
      success: true,
      patients: patients.map((patient) => ({
        _id: patient._id,
        fullName: patient.fullName,
        email: patient.email,
        phone: patient.phone,
        assignedDoctor: patient.assignedDoctor
          ? {
              _id: patient.assignedDoctor._id,
              fullName: patient.assignedDoctor.fullName,
              email: patient.assignedDoctor.email
            }
          : null
      }))
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// GET PATIENT AND ASSIGNED DOCTOR
exports.getPatientDetails = async (req, res) => {
  try {
    const { patientId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(patientId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid patient ID"
      });
    }

    const patient = await User.findOne({
      _id: patientId,
      role: "PATIENT",
      isActive: true
    })
      .select("fullName email assignedDoctor")
      .populate("assignedDoctor", "fullName email isActive role");

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient not found"
      });
    }

    const doctor = patient.assignedDoctor;

    if (
      !doctor ||
      doctor.role !== "DOCTOR" ||
      !doctor.isActive
    ) {
      return res.status(400).json({
        success: false,
        message: "Patient does not have an active assigned doctor"
      });
    }

    return res.status(200).json({
      success: true,
      patient: {
        _id: patient._id,
        fullName: patient.fullName,
        email: patient.email
      },
      doctor: {
        _id: doctor._id,
        fullName: doctor.fullName,
        email: doctor.email
      }
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// UPLOAD PATIENT IMAGE SET
exports.uploadImageSet = async (req, res) => {
  const uploadedImages = [];

  try {
    const { patientId, imageType } = req.body;
    const technicianId = req.user?.id || req.user?._id;

    if (!mongoose.Types.ObjectId.isValid(patientId)) {
      return res.status(400).json({
        success: false,
        message: "Valid patient ID is required"
      });
    }

    if (!imageType || typeof imageType !== "string" || !imageType.trim()) {
      return res.status(400).json({
        success: false,
        message: "Image type is required"
      });
    }

    if (!Array.isArray(req.files) || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please upload at least one image"
      });
    }

    if (!technicianId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized: technician ID missing"
      });
    }

    const patient = await User.findOne({
      _id: patientId,
      role: "PATIENT",
      isActive: true
    }).populate("assignedDoctor");

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Active patient not found"
      });
    }

    // Automatically retrieve the assigned doctor
    const doctor = patient.assignedDoctor;

    if (
      !doctor ||
      doctor.role !== "DOCTOR" ||
      !doctor.isActive
    ) {
      return res.status(400).json({
        success: false,
        message: "This patient does not have an active assigned doctor"
      });
    }

    // Upload all images to Cloudinary
    for (const file of req.files) {
      const image = await uploadToCloudinary(file);
      uploadedImages.push(image);
    }

    // Save one document containing the complete image set
    const imageSet = await PatientImageSet.create({
      patientId: patient._id,
      doctorId: doctor._id,
      technicianId,
      imageType: imageType.trim(),
      images: uploadedImages,
      status: "pending"
    });

    return res.status(201).json({
      success: true,
      message: "Patient image set uploaded successfully",
      imageSet: {
        _id: imageSet._id,
        patient: patient.fullName,
        doctor: doctor.fullName,
        imageType: imageSet.imageType,
        imageCount: uploadedImages.length,
        images: uploadedImages,
        status: imageSet.status,
        createdAt: imageSet.createdAt
      }
    });
  } catch (error) {
    // Prevent orphaned Cloudinary images if saving fails
    if (uploadedImages.length > 0) {
      await deleteCloudinaryImages(uploadedImages);
    }

    return res.status(500).json({
      success: false,
      message: error.message || "Image upload failed"
    });
  }
};

// GET IMAGE SETS FOR LOGGED-IN DOCTOR
exports.getDoctorImageSets = async (req, res) => {
  try {
    const doctorId = req.user?.id || req.user?._id;

    const imageSets = await PatientImageSet.find({
      doctorId
    })
      .populate("patientId", "fullName email phone")
      .populate("technicianId", "fullName")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: imageSets.length,
      imageSets
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// GET ONE IMAGE SET
exports.getImageSetById = async (req, res) => {
  try {
    const { id } = req.params;
    const doctorId = req.user?.id || req.user?._id;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid image set ID"
      });
    }

    const imageSet = await PatientImageSet.findOne({
      _id: id,
      doctorId
    })
      .populate("patientId", "fullName email phone")
      .populate("doctorId", "fullName")
      .populate("technicianId", "fullName");

    if (!imageSet) {
      return res.status(404).json({
        success: false,
        message: "Image set not found"
      });
    }

    return res.status(200).json({
      success: true,
      imageSet
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};