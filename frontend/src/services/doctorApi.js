import { api } from "@/services/api";

export const getMyPatients = async () => {
  const response = await api.get("/doctor/patients");
  return response.data;
};

export const getPatientMedicalHistory = async (patientId) => {
  const response = await api.get(
    `/doctor/patients/${patientId}/medical-history`
  );
  return response.data;
};

export const savePatientMedicalHistory = async (patientId, sections, files) => {
  const formData = new FormData();
  formData.append("sections", JSON.stringify(sections));
  files.forEach((file) => formData.append("documents", file));

  const response = await api.put(
    `/doctor/patients/${patientId}/medical-history`,
    formData,
    { headers: { "Content-Type": "multipart/form-data" } }
  );
  return response.data;
};

export const createLaboratoryInvestigationRequest = async (patientId, data) => {
  const response = await api.post(
    `/doctor/patients/${patientId}/laboratory-investigations`,
    data
  );
  return response.data;
};

export const getPatientLaboratoryInvestigationRequests = async (patientId) => {
  const response = await api.get(
    `/doctor/patients/${patientId}/laboratory-investigations`
  );
  return response.data;
};

export const getImagingTechnicians = async () => {
  const response = await api.get("/doctor/imaging-technicians");
  return response.data;
};

export const getPatientFundusRequests = async (patientId) => {
  const response = await api.get(
    `/doctor/patients/${patientId}/fundus-investigations`
  );
  return response.data;
};

export const createPatientFundusRequest = async (patientId, data) => {
  const response = await api.post(
    `/doctor/patients/${patientId}/fundus-investigations`,
    data
  );
  return response.data;
};

export const getPatientTreatmentPlans = async (patientId) => {
  const response = await api.get(
    `/doctor/patients/${patientId}/treatment-plans`
  );
  return response.data;
};

export const createPatientTreatmentPlan = async (patientId, data) => {
  const response = await api.post(
    `/doctor/patients/${patientId}/treatment-plans`,
    data
  );
  return response.data;
};

export const updatePatientTreatmentPlan = async (patientId, planId, data) => {
  const response = await api.put(
    `/doctor/patients/${patientId}/treatment-plans/${planId}`,
    data
  );
  return response.data;
};

export const deletePatientTreatmentPlan = async (patientId, planId) => {
  const response = await api.delete(
    `/doctor/patients/${patientId}/treatment-plans/${planId}`
  );
  return response.data;
};

export const getPatientPrescriptions = async (patientId) => {
  const response = await api.get(
    `/doctor/patients/${patientId}/prescriptions`
  );
  return response.data;
};

export const createPatientPrescription = async (patientId, data) => {
  const response = await api.post(
    `/doctor/patients/${patientId}/prescriptions`,
    data
  );
  return response.data;
};

export const updatePatientPrescription = async (
  patientId,
  prescriptionId,
  data
) => {
  const response = await api.put(
    `/doctor/patients/${patientId}/prescriptions/${prescriptionId}`,
    data
  );
  return response.data;
};

export const deletePatientPrescription = async (patientId, prescriptionId) => {
  const response = await api.delete(
    `/doctor/patients/${patientId}/prescriptions/${prescriptionId}`
  );
  return response.data;
};
