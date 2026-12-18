"use client";

import Image from "next/image";
import { useState } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import { useAuth } from "@/context/AuthContext";

export default function PatientProfilePage() {
  const { user, updateProfile, uploadProfilePicture } = useAuth();
  const [formChanges, setFormChanges] = useState({});
  const form = {
    fullName: user?.fullName || "",
    phone: user?.phone || "",
    dateOfBirth: user?.dateOfBirth
      ? new Date(user.dateOfBirth).toISOString().slice(0, 10)
      : "",
    address: user?.address || "",
    sex: user?.sex || "",
    ...formChanges
  };
  const [picture, setPicture] = useState(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (event) => {
    setFormChanges((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const response = await updateProfile(form);
      setSuccess(response.message);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to update your profile");
    } finally {
      setSaving(false);
    }
  };

  const handlePictureUpload = async (event) => {
    event.preventDefault();
    if (!picture) {
      setError("Choose a profile picture first.");
      return;
    }

    setUploading(true);
    setError("");
    setSuccess("");
    try {
      const response = await uploadProfilePicture(picture);
      setPicture(null);
      setSuccess(response.message);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to upload your profile picture");
    } finally {
      setUploading(false);
    }
  };

  return (
    <ProtectedRoute allowedRoles={["PATIENT"]}>
      <div>
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900">My Profile</h1>
          <p className="mt-2 text-slate-500">
            Review and update your personal details.
          </p>
        </div>
        <div className="max-w-3xl space-y-6">
          {(error || success) && (
            <div className={`p-3 rounded-lg ${error ? "bg-red-50 text-red-700" : "bg-green-50 text-green-700"}`}>
              {error || success}
            </div>
          )}

          <section className="bg-white p-6 rounded-xl shadow-sm border">
            <h3 className="font-semibold text-lg mb-4">Profile picture</h3>
            <form onSubmit={handlePictureUpload} className="flex flex-col sm:flex-row sm:items-center gap-4">
              {user?.profilePicture?.secureUrl ? (
                <Image
                  src={user.profilePicture.secureUrl}
                  alt="Patient profile"
                  width={88}
                  height={88}
                  unoptimized
                  className="w-22 h-22 rounded-full object-cover border"
                />
              ) : (
                <div className="w-22 h-22 rounded-full bg-slate-100 flex items-center justify-center text-slate-500">
                  No photo
                </div>
              )}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(event) => setPicture(event.target.files?.[0] || null)}
                aria-label="Choose profile picture"
                className="block w-full text-sm"
              />
              <button
                type="submit"
                disabled={!picture || uploading}
                className="shrink-0 bg-blue-600 hover:bg-blue-700 text-white rounded-lg px-4 py-2 disabled:opacity-50"
              >
                {uploading ? "Uploading..." : "Upload photo"}
              </button>
            </form>
            <p className="text-sm text-gray-500 mt-3">JPG, PNG or WEBP; maximum 10 MB.</p>
          </section>

          <form onSubmit={handleSave} className="bg-white p-6 rounded-xl shadow-sm border space-y-4">
            <h3 className="font-semibold text-lg">Personal details</h3>

            <label className="block text-sm font-medium text-gray-700">
              Full name
              <input
                name="fullName"
                value={form.fullName}
                onChange={handleChange}
                maxLength={120}
                required
                className="mt-1 w-full border rounded-lg p-3"
              />
            </label>

            <label className="block text-sm font-medium text-gray-700">
              Email address
              <input
                value={user?.email || ""}
                readOnly
                className="mt-1 w-full border rounded-lg p-3 bg-gray-50"
              />
            </label>

            <label className="block text-sm font-medium text-gray-700">
              NIC
              <input
                value={user?.nic || ""}
                readOnly
                className="mt-1 w-full border rounded-lg p-3 bg-gray-50"
              />
              <span className="font-normal text-gray-500">Contact the clinic if your NIC needs correction.</span>
            </label>

            <label className="block text-sm font-medium text-gray-700">
              Date of birth
              <input
                type="date"
                name="dateOfBirth"
                value={form.dateOfBirth}
                onChange={handleChange}
                max={new Date().toISOString().slice(0, 10)}
                required
                className="mt-1 w-full border rounded-lg p-3"
              />
            </label>

            <label className="block text-sm font-medium text-gray-700">
              Address
              <textarea
                name="address"
                value={form.address}
                onChange={handleChange}
                maxLength={500}
                rows={3}
                required
                className="mt-1 w-full border rounded-lg p-3"
              />
            </label>

            <label className="block text-sm font-medium text-gray-700">
              Sex
              <select
                name="sex"
                value={form.sex}
                onChange={handleChange}
                required
                className="mt-1 w-full border rounded-lg p-3 bg-white"
              >
                <option value="" disabled>Select sex</option>
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Other">Other</option>
              </select>
            </label>

            <label className="block text-sm font-medium text-gray-700">
              Mobile number
              <input
                type="tel"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                required
                className="mt-1 w-full border rounded-lg p-3"
              />
            </label>

            <button
              type="submit"
              disabled={saving}
              className="bg-blue-600 hover:bg-blue-700 text-white rounded-lg px-5 py-3 font-semibold disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save profile"}
            </button>
          </form>
        </div>
      </div>
    </ProtectedRoute>
  );
}
