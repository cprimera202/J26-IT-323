const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const medicalReportRoutes = require("./routes/medicalReportRoutes");
const adminRoutes = require("./routes/adminRoutes");
const doctorRoutes = require("./routes/doctorRoutes");
const technicianRoutes = require("./routes/technicianRoutes");
const patientRoutes = require("./routes/patientRoutes");

const patientImageRoutes = require("./routes/patientImageRoutes");
const app = express();

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:3000"
}));

app.use(express.json());

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/medical-reports", medicalReportRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/doctor", doctorRoutes);
app.use("/api/technician", technicianRoutes);
app.use("/api/patient", patientRoutes);
app.use("/api/patient-images", patientImageRoutes);

// Health check
app.get("/", (req, res) => {
  res.json({
    message: "Diabetic Retinopathy Backend Running"
  });
});

// Start server after database connection
const startServer = async () => {
  await connectDB();

  const PORT = process.env.PORT || 5000;

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer();