const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const cloudinary = require("../config/cloudinary");
const { getNextPatientCode } = require("../services/patientCodeService");

const generateToken = (user) =>
  jwt.sign(
    {
      id: user._id,
      role: user.role
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "1d"
    }
  );

const userResponse = (user) => ({
  id: user._id,
  fullName: user.fullName,
  email: user.email,
  role: user.role,
  phone: user.phone,
  mobileNumber: user.phone,
  employeeId: user.employeeId,
  medicalLicenseNumber: user.medicalLicenseNumber,
  department: user.department,
  isActive: user.isActive,
  dateOfBirth: user.dateOfBirth,
  address: user.address,
  sex: user.sex,
  nic: user.nic,
  patientCode: user.patientCode,
  accountStatus: user.accountStatus,
  profilePicture: user.profilePicture,
  rejectionReason: user.rejectionReason
});

const isValidDateOfBirth = (value) => {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);
  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value &&
    value < new Date().toISOString().slice(0, 10)
  );
};

exports.register = async (req, res) => {
  try {
    const { fullName, email, password, phone, dateOfBirth, address, sex, nic } = req.body;

    if (
      typeof fullName !== "string" ||
      !fullName.trim() ||
      typeof email !== "string" ||
      !email.trim() ||
      typeof password !== "string" ||
      typeof phone !== "string" ||
      !phone.trim() ||
      typeof address !== "string" ||
      !address.trim() ||
      !sex ||
      typeof nic !== "string" ||
      !nic.trim() ||
      !dateOfBirth
    ) {
      return res.status(400).json({
        message: "Please provide all required patient details"
      });
    }

    if (fullName.trim().length > 120 || address.trim().length > 500) {
      return res.status(400).json({
        message: "Name or address exceeds the allowed length"
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must contain at least 8 characters"
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return res.status(400).json({ message: "Please provide a valid email address" });
    }
    if (!/^\+?[\d\s()-]{7,20}$/.test(phone.trim())) {
      return res.status(400).json({ message: "Please provide a valid phone number" });
    }
    if (!["Male", "Female", "Other"].includes(sex)) {
      return res.status(400).json({ message: "Please select a valid sex" });
    }
    if (!isValidDateOfBirth(dateOfBirth)) {
      return res.status(400).json({ message: "Please provide a valid date of birth" });
    }

    const normalizedNic = nic.trim().toUpperCase();
    if (!/^(?:\d{9}[VX]|\d{12})$/.test(normalizedNic)) {
      return res.status(400).json({ message: "Please provide a valid NIC number" });
    }

    const existingUser = await User.findOne({
      $or: [{ email: normalizedEmail }, { nic: normalizedNic }]
    });
    if (existingUser?.email === normalizedEmail) {
      return res.status(409).json({ message: "Email already registered" });
    }
    if (existingUser?.nic === normalizedNic) {
      return res.status(409).json({ message: "An account with this NIC already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const patientCode = await getNextPatientCode();
    const user = await User.create({
      fullName: fullName.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      phone: phone.trim(),
      dateOfBirth: new Date(`${dateOfBirth}T00:00:00.000Z`),
      address: address.trim(),
      sex,
      nic: normalizedNic,
      patientCode,
      role: "PATIENT",
      accountStatus: "PENDING",
      isActive: false
    });

    return res.status(201).json({
      message: "Registration submitted. An administrator must verify your account before you can log in.",
      user: userResponse(user)
    });
  } catch (error) {
    if (error.code === 11000) {
      if (error.keyPattern?.nic) {
        return res.status(409).json({ message: "NIC already registered" });
      }
      if (error.keyPattern?.email) {
        return res.status(409).json({ message: "Email already registered" });
      }
    }

    console.error("Patient registration failed:", error);
    return res.status(500).json({ message: "Registration failed" });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase()
    }).select("+password");
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    if (user.role === "PATIENT" && user.accountStatus !== "VERIFIED") {
      return res.status(403).json({
        message: user.accountStatus === "REJECTED"
          ? "Your patient account was not verified. Please contact the clinic."
          : "Your account is awaiting administrator verification."
      });
    }

    if (!user.isActive) {
      return res.status(403).json({ message: "Your account is deactivated" });
    }

    return res.status(200).json({
      message: "Login successful",
      token: generateToken(user),
      user: userResponse(user)
    });
  } catch (error) {
    return res.status(500).json({
      message: "Login failed",
      error: error.message
    });
  }
};

exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user || !user.isActive || (user.role === "PATIENT" && user.accountStatus !== "VERIFIED")) {
      return res.status(404).json({ message: "User not found or inactive" });
    }

    return res.status(200).json({ user: userResponse(user) });
  } catch (error) {
    return res.status(500).json({ message: "Unable to get user details" });
  }
};

exports.updatePatientProfile = async (req, res) => {
  try {
    const user = await User.findOne({ _id: req.user.id, role: "PATIENT" });
    if (!user) {
      return res.status(404).json({ message: "Patient account not found" });
    }

    const { fullName, phone, dateOfBirth, address, sex } = req.body;
    if (
      fullName === undefined &&
      phone === undefined &&
      dateOfBirth === undefined &&
      address === undefined &&
      sex === undefined
    ) {
      return res.status(400).json({ message: "No profile details were provided" });
    }

    if (fullName !== undefined) {
      if (typeof fullName !== "string" || !fullName.trim() || fullName.trim().length > 120) {
        return res.status(400).json({ message: "Please provide a valid full name" });
      }
      user.fullName = fullName.trim();
    }
    if (phone !== undefined) {
      if (typeof phone !== "string" || !/^\+?[\d\s()-]{7,20}$/.test(phone.trim())) {
        return res.status(400).json({ message: "Please provide a valid phone number" });
      }
      user.phone = phone.trim();
    }
    if (dateOfBirth !== undefined) {
      if (!isValidDateOfBirth(dateOfBirth)) {
        return res.status(400).json({ message: "Please provide a valid date of birth" });
      }
      user.dateOfBirth = new Date(`${dateOfBirth}T00:00:00.000Z`);
    }
    if (address !== undefined) {
      if (typeof address !== "string" || !address.trim() || address.trim().length > 500) {
        return res.status(400).json({ message: "Please provide a valid address" });
      }
      user.address = address.trim();
    }
    if (sex !== undefined) {
      if (!["Male", "Female", "Other"].includes(sex)) {
        return res.status(400).json({ message: "Please select a valid sex" });
      }
      user.sex = sex;
    }

    await user.save();
    return res.status(200).json({
      message: "Profile updated successfully",
      user: userResponse(user)
    });
  } catch (error) {
    console.error("Patient profile update failed:", error);
    return res.status(500).json({ message: "Unable to update patient profile" });
  }
};

exports.uploadPatientProfilePicture = async (req, res) => {
  let uploaded;
  try {
    if (!req.file) {
      return res.status(400).json({ message: "Please select a profile picture" });
    }

    const user = await User.findOne({ _id: req.user.id, role: "PATIENT" });
    if (!user) {
      return res.status(404).json({ message: "Patient account not found" });
    }

    uploaded = await new Promise((resolve, reject) => {
      cloudinary.uploader.upload_stream(
        {
          folder: "diabetic-retinopathy/profile-pictures",
          resource_type: "image"
        },
        (error, result) => {
          if (error) return reject(error);
          resolve({ publicId: result.public_id, secureUrl: result.secure_url });
        }
      ).end(req.file.buffer);
    });

    const previousPublicId = user.profilePicture?.publicId;
    user.profilePicture = uploaded;
    await user.save();

    if (previousPublicId) {
      try {
        await cloudinary.uploader.destroy(previousPublicId);
      } catch (cleanupError) {
        console.error("Unable to remove previous patient profile picture:", cleanupError);
      }
    }

    return res.status(200).json({
      message: "Profile picture updated successfully",
      user: userResponse(user)
    });
  } catch (error) {
    console.error("Patient profile picture upload failed:", error);
    if (uploaded?.publicId) {
      try {
        await cloudinary.uploader.destroy(uploaded.publicId);
      } catch (cleanupError) {
        console.error("Unable to remove failed patient profile picture upload:", cleanupError);
      }
    }
    return res.status(500).json({ message: "Unable to upload profile picture" });
  }
};

exports.createStaff = async (req, res) => {
  try {
    const {
      fullName,
      email,
      password,
      phone,
      mobileNumber,
      role,
      employeeId,
      medicalLicenseNumber,
      department
    } = req.body;
    const mobile = typeof mobileNumber === "string" ? mobileNumber : phone;

    if (
      !fullName ||
      !email ||
      !password ||
      !role ||
      !employeeId ||
      !medicalLicenseNumber ||
      !department ||
      !mobile
    ) {
      return res.status(400).json({ message: "Please provide all required fields" });
    }
    if (typeof fullName !== "string" || !fullName.trim() || fullName.trim().length > 120) {
      return res.status(400).json({ message: "Please provide a valid full name" });
    }
    if (!["DOCTOR", "TECHNICIAN"].includes(role)) {
      return res.status(400).json({
        message: "Only DOCTOR or TECHNICIAN accounts can be created here"
      });
    }
    if (typeof password !== "string" || password.length < 8) {
      return res.status(400).json({
        message: "Password must contain at least 8 characters"
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return res.status(400).json({ message: "Please provide a valid email address" });
    }
    if (!/^\+?[\d\s()-]{7,20}$/.test(mobile.trim())) {
      return res.status(400).json({ message: "Please provide a valid mobile number" });
    }
    if (typeof employeeId !== "string" || !employeeId.trim() || employeeId.trim().length > 50) {
      return res.status(400).json({ message: "Please provide a valid employee ID" });
    }
    if (
      typeof medicalLicenseNumber !== "string" ||
      !medicalLicenseNumber.trim() ||
      medicalLicenseNumber.trim().length > 100
    ) {
      return res.status(400).json({ message: "Please provide a valid medical license number" });
    }
    if (
      typeof department !== "string" ||
      ![
        "Ophthalmology",
        "Vitreoretinal Unit",
        "Medical Retina",
        "Retinal Imaging Unit",
        "Biochemistry"
      ].includes(department)
    ) {
      return res.status(400).json({ message: "Please select a valid department" });
    }

    const normalizedEmployeeId = employeeId.trim().toUpperCase();
    const normalizedLicenseNumber = medicalLicenseNumber.trim().toUpperCase();
    const existingUser = await User.findOne({
      $or: [
        { email: normalizedEmail },
        { employeeId: normalizedEmployeeId },
        { medicalLicenseNumber: normalizedLicenseNumber }
      ]
    });
    if (existingUser?.email === normalizedEmail) {
      return res.status(409).json({ message: "Email already registered" });
    }
    if (existingUser?.employeeId === normalizedEmployeeId) {
      return res.status(409).json({ message: "Employee ID already registered" });
    }
    if (existingUser?.medicalLicenseNumber === normalizedLicenseNumber) {
      return res.status(409).json({ message: "Medical license number already registered" });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const user = await User.create({
      fullName: fullName.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      phone: mobile.trim(),
      role,
      employeeId: normalizedEmployeeId,
      medicalLicenseNumber: normalizedLicenseNumber,
      department: department.trim()
    });

    return res.status(201).json({
      message: `${role} account created successfully`,
      user: userResponse(user)
    });
  } catch (error) {
    if (error.code === 11000) {
      if (error.keyPattern?.employeeId) {
        return res.status(409).json({ message: "Employee ID already registered" });
      }
      if (error.keyPattern?.medicalLicenseNumber) {
        return res.status(409).json({ message: "Medical license number already registered" });
      }
      return res.status(409).json({ message: "Email already registered" });
    }

    return res.status(500).json({
      message: "Staff account creation failed",
      error: error.message
    });
  }
};
