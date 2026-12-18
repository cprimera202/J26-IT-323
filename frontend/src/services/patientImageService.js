
const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

// Get authentication token
const getToken = () => {
  if (typeof window === "undefined") return null;

  return sessionStorage.getItem("token");
};

// Common API request function
const request = async (endpoint, options = {}) => {
  const token = getToken();

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      ...(options.body instanceof FormData
        ? {}
        : { "Content-Type": "application/json" }),

      ...(token
        ? { Authorization: `Bearer ${token}` }
        : {}),

      ...options.headers,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || `Request failed with status ${response.status}`
    );
  }

  return data;
};

// Patient image API services
export const patientImageService = {
  // Get all patients for technician
  getPatients: () =>
    request("/patient-images/patients"),

  // Get specific patient details
  getPatientDetails: (patientId) =>
    request(`/patient-images/patients/${patientId}`),

  // Upload multiple patient images
  uploadImages: (formData) =>
    request("/patient-images/upload", {
      method: "POST",
      body: formData,
    }),

  // Get image sets belonging to logged-in doctor
  getDoctorImageSets: () =>
    request("/patient-images/doctor"),

  // Get individual image set
  getImageSet: (id) =>
    request(`/patient-images/${id}`),
};
