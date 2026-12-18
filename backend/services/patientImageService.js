const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const getToken = () => {
  if (typeof window === "undefined") return null;

  return (
    localStorage.getItem("token") ||
    localStorage.getItem("authToken")
  );
};

const request = async (endpoint, options = {}) => {
  const token = getToken();

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      ...(options.body instanceof FormData
        ? {}
        : { "Content-Type": "application/json" }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Something went wrong");
  }

  return data;
};

export const patientImageService = {
  getPatients: () =>
    request("/patient-images/patients"),

  getPatientDetails: (patientId) =>
    request(`/patient-images/patients/${patientId}`),

  uploadImages: (formData) =>
    request("/patient-images/upload", {
      method: "POST",
      body: formData,
    }),

  getDoctorImageSets: () =>
    request("/patient-images/doctor"),

  getImageSet: (id) =>
    request(`/patient-images/${id}`),
};