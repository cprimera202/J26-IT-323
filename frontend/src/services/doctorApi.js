import { api } from "@/services/api";

export const getMyPatients = async () => {
  const response = await api.get("/doctor/patients");
  return response.data;
};
