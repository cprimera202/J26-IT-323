
import { api } from "@/services/api";

const BASE_URL = "/medical-reports";

// Patient: Upload PDF
export const uploadMedicalReport = async (file) => {
  const formData = new FormData();
  formData.append("file", file);

  const response = await api.post(`${BASE_URL}/upload`, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return response.data;
};

// Patient: Get own reports
export const getMedicalReports = async () => {
  const response = await api.get(BASE_URL);
  return response.data;
};

// Patient/Doctor: Get one report
export const getMedicalReportById = async (id) => {
  const response = await api.get(`${BASE_URL}/${id}`);
  return response.data;
};

// Doctor: Get pending reports
export const getPendingMedicalReports = async () => {
  const response = await api.get(`${BASE_URL}/pending`);
  return response.data;
};

// Doctor: Approve all or reject entire report
export const reviewMedicalReport = async (id, reviewData) => {
  const response = await api.put(
    `${BASE_URL}/${id}/review`,
    reviewData
  );

  return response.data;
};
