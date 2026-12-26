import { api } from "@/services/api";

export const getMyLaboratoryInvestigationRequests = async () => {
  const response = await api.get("/patient/laboratory-investigations");
  return response.data;
};

export const getMyFundusInvestigationRequests = async () => {
  const response = await api.get("/patient/fundus-investigations");
  return response.data;
};

export const getMyTreatmentPlans = async () => {
  const response = await api.get("/patient/treatment-plans");
  return response.data;
};

export const getMyPrescriptions = async () => {
  const response = await api.get("/patient/prescriptions");
  return response.data;
};

export const uploadLaboratoryInvestigationAttachments = async (
  requestId,
  formData
) => {
  const response = await api.post(
    `/patient/laboratory-investigations/${requestId}/attachments`,
    formData,
    { headers: { "Content-Type": "multipart/form-data" } }
  );
  return response.data;
};

export const deleteLaboratoryInvestigationAttachment = async (
  requestId,
  attachmentId
) => {
  const response = await api.delete(
    `/patient/laboratory-investigations/${requestId}/attachments/${attachmentId}`
  );
  return response.data;
};
