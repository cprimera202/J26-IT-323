import { api } from "@/services/api";

export const getMyFundusRequests = async () => {
  const response = await api.get("/technician/fundus-requests");
  return response.data;
};
