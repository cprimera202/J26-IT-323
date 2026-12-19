import { api } from "@/services/api";

export const getMyPatients = async () => {
  const response = await api.get("/doctor/patients");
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
