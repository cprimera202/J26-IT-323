"use client";

import { useEffect, useRef, useState } from "react";
import { patientImageService } from "@/services/patientImageService";

const IMAGE_TYPES = [
  "Fundus Image",
  "OCT Image",
  "Fundus Angiography",
  "OCTA Image",
  "Other",
];

export default function PatientImageUploadPage() {
  const [patients, setPatients] = useState([]);
  const [patientId, setPatientId] = useState("");
  const [imageType, setImageType] = useState("Fundus Image");
  const [images, setImages] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fileInputRef = useRef(null);

  useEffect(() => {
    loadPatients();
  }, []);

  useEffect(() => {
    const urls = images.map((file) => URL.createObjectURL(file));
    setPreviews(urls);

    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, [images]);

  const loadPatients = async () => {
    try {
      setLoading(true);
      const data = await patientImageService.getPatients();
      setPatients(data.patients || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleImageChange = (event) => {
    const selectedFiles = Array.from(event.target.files || []);
    setError("");
    setSuccess("");

    const validFiles = selectedFiles.filter((file) =>
      ["image/jpeg", "image/png", "image/webp"].includes(file.type)
    );

    if (validFiles.length !== selectedFiles.length) {
      setError("Only JPG, PNG, and WEBP images are allowed.");
    }

    if (images.length + validFiles.length > 10) {
      setError("You can upload a maximum of 10 images per image set.");
      event.target.value = "";
      return;
    }

    const oversized = validFiles.some((file) => file.size > 10 * 1024 * 1024);

    if (oversized) {
      setError("Each image must be smaller than 10 MB.");
      event.target.value = "";
      return;
    }

    setImages((previous) => [...previous, ...validFiles]);
    event.target.value = "";
  };

  const removeImage = (index) => {
    setImages((previous) => previous.filter((_, i) => i !== index));
  };

  const handleUpload = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!patientId) {
      setError("Please select a patient.");
      return;
    }

    if (!images.length) {
      setError("Please select at least one image.");
      return;
    }

    const selectedPatient = patients.find(
      (patient) => patient._id === patientId
    );

    if (!selectedPatient?.assignedDoctor) {
      setError("This patient has no assigned doctor. Please contact the administrator.");
      return;
    }

    try {
      setUploading(true);

      const formData = new FormData();
      formData.append("patientId", patientId);
      formData.append("imageType", imageType);

      images.forEach((image) => {
        formData.append("images", image);
      });

      await patientImageService.uploadImages(formData);

      setSuccess("Patient images uploaded successfully.");
      setPatientId("");
      setImageType("Fundus Image");
      setImages([]);
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const selectedPatient = patients.find(
    (patient) => patient._id === patientId
  );

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        {/* Header */}
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-wider text-orange-600">
            Technician Dashboard
          </p>

          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
            Patient Image Upload
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Upload patient eye images and send them to the assigned doctor.
          </p>
        </div>

        {/* Alerts */}
        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-5 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
            {success}
          </div>
        )}

        <form onSubmit={handleUpload} className="space-y-6">
          {/* Patient Details */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">
              01. Patient Information
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Select the patient whose images you want to upload.
            </p>

            <div className="mt-5">
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Select Patient
              </label>

              <select
                value={patientId}
                onChange={(e) => setPatientId(e.target.value)}
                disabled={loading}
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
              >
                <option value="">
                  {loading ? "Loading patients..." : "Choose a patient"}
                </option>

                {patients.map((patient) => (
                  <option key={patient._id} value={patient._id}>
                    {patient.fullName} — {patient.email}
                  </option>
                ))}
              </select>
            </div>

            {selectedPatient && (
              <div className="mt-5 rounded-xl bg-orange-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-orange-700">
                  Selected patient
                </p>

                <p className="mt-1 font-bold text-slate-900">
                  {selectedPatient.fullName}
                </p>

                <p className="mt-1 text-sm text-slate-600">
                  {selectedPatient.email}
                </p>

                <div className="mt-3 border-t border-orange-100 pt-3">
                  <p className="text-xs text-slate-500">
                    Assigned Doctor
                  </p>

                  <p className="mt-1 text-sm font-semibold text-slate-800">
                    {selectedPatient.assignedDoctor?.fullName ||
                      "No doctor assigned"}
                  </p>
                </div>
              </div>
            )}
          </section>

          {/* Image Type */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">
              02. Image Information
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Select the type of eye image you are uploading.
            </p>

            <div className="mt-5">
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Image Type
              </label>

              <select
                value={imageType}
                onChange={(e) => setImageType(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
              >
                {IMAGE_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>
          </section>

          {/* Image Upload */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  03. Upload Images
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Select multiple images belonging to the same image type.
                </p>
              </div>

              <span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-bold text-orange-700">
                {images.length}/10 Images
              </span>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              onChange={handleImageChange}
              className="hidden"
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="mt-5 flex w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-orange-300 bg-orange-50/50 px-5 py-10 text-center transition hover:border-orange-500 hover:bg-orange-50"
            >
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-orange-100 text-orange-600">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  className="h-6 w-6"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 16V4m0 0L7 9m5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"
                  />
                </svg>
              </div>

              <span className="text-sm font-bold text-slate-800">
                Click to select images
              </span>

              <span className="mt-1 text-xs text-slate-500">
                JPG, PNG or WEBP · Maximum 10 MB per image
              </span>
            </button>

            {/* Preview */}
            {images.length > 0 && (
              <div className="mt-6">
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-800">
                    Selected Images
                  </h3>

                  <button
                    type="button"
                    onClick={() => setImages([])}
                    className="text-xs font-semibold text-red-600 hover:text-red-700"
                  >
                    Remove all
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                  {previews.map((preview, index) => (
                    <div
                      key={`${images[index]?.name}-${index}`}
                      className="group relative overflow-hidden rounded-xl border border-slate-200 bg-slate-50"
                    >
                      <img
                        src={preview}
                        alt={`Selected eye image ${index + 1}`}
                        className="h-36 w-full object-cover"
                      />

                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        className="absolute right-2 top-2 rounded-lg bg-white/95 px-2 py-1 text-xs font-bold text-red-600 shadow hover:bg-red-50"
                      >
                        Remove
                      </button>

                      <div className="p-2">
                        <p className="truncate text-xs font-semibold text-slate-700">
                          {images[index]?.name}
                        </p>
                        <p className="mt-1 text-[11px] text-slate-500">
                          {(images[index]?.size / (1024 * 1024)).toFixed(2)} MB
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* Submit */}
          <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => {
                setPatientId("");
                setImageType("Fundus Image");
                setImages([]);
                setError("");
                setSuccess("");
              }}
              className="rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Clear Form
            </button>

            <button
              type="submit"
              disabled={uploading || loading || !images.length}
              className="rounded-xl bg-orange-600 px-7 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {uploading ? "Uploading Images..." : "Upload Patient Images"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}