
import { api } from "@/services/api";

// Get all registered patients
export const getAllPatients = async () => {
  const response = await api.get("/admin/patients");
  return response.data;
};

// Get all available doctors
export const getAllDoctors = async () => {
  const response = await api.get("/admin/doctors");
  return response.data;
};

export const getAllStaff = async () => {
  const response = await api.get("/admin/staff");
  return response.data;
};

export const setStaffActiveStatus = async (staffId, isActive) => {
  const response = await api.patch(`/admin/staff/${staffId}/status`, { isActive });
  return response.data;
};

export const verifyPatient = async (patientId) => {
  const response = await api.patch(`/admin/patients/${patientId}/verify`);
  return response.data;
};

// Assign or change doctor
export const assignDoctor = async (patientId, doctorId) => {
  const response = await api.put("/admin/assign-doctor", {
    patientId,
    doctorId
  });

  return response.data;
};
