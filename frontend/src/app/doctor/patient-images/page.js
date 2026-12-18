"use client";

import { useEffect, useState } from "react";
import { patientImageService } from "@/services/patientImageService";

export default function DoctorPatientImagesPage() {
  const [imageSets, setImageSets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [selectedType, setSelectedType] = useState("All");

  useEffect(() => {
    loadImageSets();
  }, []);

  const loadImageSets = async () => {
    try {
      setLoading(true);

      const data = await patientImageService.getDoctorImageSets();

      setImageSets(data.imageSets || data.sets || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const imageTypes = [
    "All",
    "Fundus Image",
    "OCT Image",
    "Fundus Angiography",
    "OCTA Image",
    "Other",
  ];

  const filteredSets = imageSets.filter((set) => {
    const patientName = set.patientId?.fullName || "";
    const matchesSearch = patientName
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesType =
      selectedType === "All" || set.imageType === selectedType;

    return matchesSearch && matchesType;
  });

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-wider text-orange-600">
            Doctor Dashboard
          </p>

          <h1 className="mt-2 text-3xl font-bold text-slate-900">
            Patient Eye Images
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Review eye images uploaded by your assigned patients' technicians.
          </p>
        </div>

        {/* Summary */}
        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-slate-500">
              Total Image Sets
            </p>
            <p className="mt-2 text-3xl font-bold text-slate-900">
              {imageSets.length}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-slate-500">
              Total Images
            </p>
            <p className="mt-2 text-3xl font-bold text-slate-900">
              {imageSets.reduce(
                (total, set) => total + (set.images?.length || 0),
                0
              )}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-slate-500">
              Patients
            </p>
            <p className="mt-2 text-3xl font-bold text-slate-900">
              {new Set(
                imageSets.map((set) => set.patientId?._id).filter(Boolean)
              ).size}
            </p>
          </div>
        </div>

        {/* Search and Filter */}
        <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex flex-col gap-4 md:flex-row">
            <div className="flex-1">
              <label className="mb-2 block text-xs font-bold uppercase tracking-wide text-slate-500">
                Search Patient
              </label>

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by patient name..."
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
              />
            </div>

            <div className="w-full md:w-64">
              <label className="mb-2 block text-xs font-bold uppercase tracking-wide text-slate-500">
                Filter by Image Type
              </label>

              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
              >
                {imageTypes.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Loading */}
        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white py-16 text-center">
            <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-orange-100 border-t-orange-600" />
            <p className="mt-4 text-sm text-slate-500">
              Loading patient images...
            </p>
          </div>
        ) : filteredSets.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-orange-50 text-orange-600">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                className="h-7 w-7"
              >
                <rect x="3" y="3" width="18" height="18" rx="3" />
                <circle cx="8.5" cy="8.5" r="1.5" />
                <path d="m21 15-5-5L5 21" />
              </svg>
            </div>

            <h3 className="mt-4 text-lg font-bold text-slate-900">
              No patient images found
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Uploaded patient image sets will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {filteredSets.map((set) => (
              <div
                key={set._id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
              >
                {/* Set Header */}
                <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">
                      {set.patientId?.fullName || "Unknown Patient"}
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                      {set.patientId?.email || "No email available"}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-orange-50 px-3 py-1.5 text-xs font-bold text-orange-700">
                      {set.imageType || "Unknown Type"}
                    </span>

                    <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
                      {set.images?.length || 0} Images
                    </span>
                  </div>
                </div>

                {/* Set Details */}
                <div className="grid grid-cols-1 gap-3 bg-slate-50 px-5 py-4 text-sm sm:grid-cols-2">
                  <div>
                    <span className="text-slate-500">Uploaded Date: </span>
                    <span className="font-semibold text-slate-800">
                      {formatDate(set.createdAt)}
                    </span>
                  </div>

                  <div>
                    <span className="text-slate-500">Technician: </span>
                    <span className="font-semibold text-slate-800">
                      {set.technicianId?.fullName || "Unknown"}
                    </span>
                  </div>
                </div>

                {/* Images */}
                <div className="p-5">
                  <h3 className="mb-4 text-sm font-bold text-slate-800">
                    Uploaded Images
                  </h3>

                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                    {(set.images || []).map((image, index) => (
                      <a
                        key={image.publicId || image._id || index}
                        href={image.url}
                        target="_blank"
                        rel="noreferrer"
                        className="group overflow-hidden rounded-xl border border-slate-200 bg-slate-50"
                      >
                        <div className="overflow-hidden">
                          <img
                            src={image.url}
                            alt={`${set.imageType} ${index + 1}`}
                            className="h-40 w-full object-cover transition duration-300 group-hover:scale-105"
                          />
                        </div>

                        <div className="flex items-center justify-between p-3">
                          <span className="text-xs font-semibold text-slate-700">
                            Image {index + 1}
                          </span>

                          <span className="text-xs font-bold text-orange-600">
                            View
                          </span>
                        </div>
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}