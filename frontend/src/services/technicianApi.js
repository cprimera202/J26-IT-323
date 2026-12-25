import { api } from "@/services/api";

export const getMyFundusRequests = async () => {
  const response = await api.get("/technician/fundus-requests");
  return response.data;
};

export const uploadFundusAttachments = async (requestId, formData) => {
  const response = await api.post(
    `/technician/fundus-requests/${requestId}/attachments`,
    formData,
    { headers: { "Content-Type": "multipart/form-data" } }
  );
  return response.data;
};

export const deleteFundusAttachment = async (requestId, attachmentId) => {
  const response = await api.delete(
    `/technician/fundus-requests/${requestId}/attachments/${attachmentId}`
  );
  return response.data;
};

export const checkFundusAvailability = async (data) => {
  const response = await api.post(
    `/technician/fundus-requests/${data.requestId}/availability`,
    { date: data.date, timeSlot: data.timeSlot }
  );
  return response.data;
};

export const scheduleFundusRequest = async (requestId, data) => {
  const response = await api.put(
    `/technician/fundus-requests/${requestId}/schedule`,
    data
  );
  return response.data;
};
