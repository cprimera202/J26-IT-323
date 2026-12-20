import { api } from "@/services/api";

export const getMyFundusRequests = async () => {
  const response = await api.get("/technician/fundus-requests");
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
