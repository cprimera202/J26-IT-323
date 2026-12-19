"use client";

import { useEffect, useState } from "react";
import { api } from "@/services/api";
import { getAllStaff, setStaffActiveStatus } from "@/services/adminApi";
import ProtectedRoute from "@/components/ProtectedRoute";

const emptyForm = {
  fullName: "",
  email: "",
  password: "",
  employeeId: "",
  medicalLicenseNumber: "",
  department: "",
  mobileNumber: "",
  role: "DOCTOR"
};

const inputClass =
  "w-full rounded-lg border border-[#D5E2F0] bg-white p-3 text-[#10243E] placeholder:text-[#4A607A]/60 outline-none transition focus:border-[#0F52BA] focus:ring-2 focus:ring-[#2B7DE9]/30";

export default function CreateStaffPage() {
  const [form, setForm] = useState(emptyForm);

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [staff, setStaff] = useState([]);
  const [staffSearch, setStaffSearch] = useState("");
  const [staffLoading, setStaffLoading] = useState(true);
  const [staffError, setStaffError] = useState("");
  const [updatingStaffId, setUpdatingStaffId] = useState(null);

  useEffect(() => {
    let active = true;

    const loadStaff = async () => {
      try {
        const response = await getAllStaff();
        if (active) setStaff(response.staff || []);
      } catch (err) {
        if (active) {
          setStaffError(
            err.response?.data?.message || "Failed to load staff information"
          );
        }
      } finally {
        if (active) setStaffLoading(false);
      }
    };

    loadStaff();
    return () => {
      active = false;
    };
  }, []);

  const openCreateForm = () => {
    setError("");
    setMessage("");
    setShowCreateForm(true);
  };

  const closeCreateForm = () => {
    if (loading) return;
    setShowCreateForm(false);
    setError("");
  };

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setMessage("");
    setError("");

    try {
      const response = await api.post("/auth/create-staff", form);

      setMessage(response.data.message);
      setForm(emptyForm);
      setShowCreateForm(false);

      const staffResponse = await getAllStaff();
      setStaff(staffResponse.staff || []);

    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to create account"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleStaffStatusChange = async (member) => {
    try {
      setUpdatingStaffId(member._id);
      setStaffError("");
      const response = await setStaffActiveStatus(member._id, !member.isActive);
      setStaff((currentStaff) =>
        currentStaff.map((staffMember) =>
          staffMember._id === member._id
            ? { ...staffMember, isActive: response.staff.isActive }
            : staffMember
        )
      );
      setMessage(response.message);
    } catch (err) {
      setStaffError(
        err.response?.data?.message || "Unable to update staff account status"
      );
    } finally {
      setUpdatingStaffId(null);
    }
  };

  const filteredStaff = staff.filter((member) => {
    const searchText = staffSearch.toLowerCase();
    return (
      member.fullName?.toLowerCase().includes(searchText) ||
      member.email?.toLowerCase().includes(searchText) ||
      member.phone?.toLowerCase().includes(searchText) ||
      member.employeeId?.toLowerCase().includes(searchText) ||
      member.medicalLicenseNumber?.toLowerCase().includes(searchText) ||
      member.department?.toLowerCase().includes(searchText)
    );
  });

  const doctorCount = staff.filter((member) => member.role === "DOCTOR").length;
  const technicianCount = staff.filter((member) => member.role === "TECHNICIAN").length;

  return (
    <ProtectedRoute allowedRoles={["ADMIN"]}>
      <div>
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900">Staff Management</h1>
          <p className="mt-2 text-slate-500">
            View registered doctors and laboratory technicians, or create a new account.
          </p>
        </div>

        <div className="space-y-6">

          {/* Top bar: create button */}
          <div className="flex justify-end">
            <button
              type="button"
              onClick={openCreateForm}
              className="inline-flex items-center gap-2 rounded-lg bg-[#0F52BA] px-5 py-3 font-semibold text-white shadow-sm transition hover:bg-[#2B7DE9]"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                className="h-4 w-4"
              >
                <path d="M12 5v14M5 12h14" />
              </svg>
              Create User
            </button>
          </div>

          {message && (
            <p className="rounded-lg border border-green-200 bg-green-50 p-3 text-green-700">
              {message}
            </p>
          )}

          {/* Staff grid */}
          <div className="overflow-hidden rounded-xl border border-[#D5E2F0] bg-white shadow-sm">
            <div className="flex flex-col justify-between gap-4 border-b border-[#D5E2F0] p-5 md:flex-row">
              <div>
                <h2 className="text-lg font-semibold text-[#0B2E59]">
                  Staff Details
                </h2>
                <p className="mt-1 text-sm text-[#4A607A]">
                  Doctors and laboratory technicians registered in the system.
                </p>
              </div>
              <input
                type="text"
                placeholder="Search staff..."
                value={staffSearch}
                onChange={(e) => setStaffSearch(e.target.value)}
                className="rounded-lg border border-[#D5E2F0] bg-white px-4 py-2 text-sm text-[#10243E] outline-none transition placeholder:text-[#4A607A]/60 focus:border-[#0F52BA] focus:ring-2 focus:ring-[#2B7DE9]/30 md:w-72"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 border-b border-[#D5E2F0] p-5 sm:grid-cols-3">
              <div className="rounded-lg bg-[#EBF3FC] p-4">
                <p className="text-sm text-[#4A607A]">All Staff</p>
                <p className="mt-1 text-2xl font-bold text-[#0B2E59]">{staff.length}</p>
              </div>
              <div className="rounded-lg bg-[#EBF3FC] p-4">
                <p className="text-sm text-[#4A607A]">Doctors</p>
                <p className="mt-1 text-2xl font-bold text-[#0B2E59]">{doctorCount}</p>
              </div>
              <div className="rounded-lg bg-[#EBF3FC] p-4">
                <p className="text-sm text-[#4A607A]">Laboratory Technicians</p>
                <p className="mt-1 text-2xl font-bold text-[#0B2E59]">{technicianCount}</p>
              </div>
            </div>

            {staffError && (
              <p className="m-5 rounded-lg border border-red-200 bg-red-50 p-3 text-red-700">
                {staffError}
              </p>
            )}

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#0B2E59] text-white">
                  <tr>
                    <th className="px-5 py-4 font-semibold">Name</th>
                    <th className="px-5 py-4 font-semibold">Role</th>
                    <th className="px-5 py-4 font-semibold">Email</th>
                    <th className="px-5 py-4 font-semibold">Mobile</th>
                    <th className="px-5 py-4 font-semibold">Employee ID</th>
                    <th className="px-5 py-4 font-semibold">License Number</th>
                    <th className="px-5 py-4 font-semibold">Department</th>
                    <th className="px-5 py-4 font-semibold">Status</th>
                    <th className="px-5 py-4 font-semibold">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#D5E2F0]">
                  {staffLoading ? (
                    <tr>
                      <td colSpan="9" className="py-10 text-center text-[#4A607A]">
                        Loading staff details...
                      </td>
                    </tr>
                  ) : filteredStaff.length === 0 ? (
                    <tr>
                      <td colSpan="9" className="py-10 text-center text-[#4A607A]">
                        No staff found.
                      </td>
                    </tr>
                  ) : (
                    filteredStaff.map((member) => (
                      <tr key={member._id} className="transition hover:bg-[#EBF3FC]">
                        <td className="px-5 py-4 font-medium text-[#10243E]">{member.fullName}</td>
                        <td className="px-5 py-4 text-[#10243E]">
                          {member.role === "DOCTOR" ? "Doctor" : "Laboratory Technician"}
                        </td>
                        <td className="px-5 py-4 text-[#10243E]">{member.email}</td>
                        <td className="px-5 py-4 text-[#10243E]">{member.phone || "Not provided"}</td>
                        <td className="px-5 py-4 text-[#10243E]">{member.employeeId || "Not provided"}</td>
                        <td className="px-5 py-4 text-[#10243E]">{member.medicalLicenseNumber || "Not provided"}</td>
                        <td className="px-5 py-4 text-[#10243E]">{member.department || "Not provided"}</td>
                        <td className="px-5 py-4">
                          <span className={`rounded-full px-3 py-1 text-xs font-medium ${
                            member.isActive
                              ? "bg-green-100 text-green-700"
                              : "bg-red-100 text-red-700"
                          }`}>
                            {member.isActive ? "Active" : "Inactive"}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <button
                            type="button"
                            onClick={() => handleStaffStatusChange(member)}
                            disabled={updatingStaffId === member._id}
                            className={`rounded-lg px-4 py-2 text-sm font-medium text-white transition disabled:opacity-50 ${
                              member.isActive
                                ? "bg-red-600 hover:bg-red-700"
                                : "bg-green-600 hover:bg-green-700"
                            }`}
                          >
                            {updatingStaffId === member._id
                              ? "Updating..."
                              : member.isActive
                                ? "Deactivate"
                                : "Activate"}
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="border-t border-[#D5E2F0] bg-[#F6F9FC] p-4 text-sm text-[#4A607A]">
              Showing {filteredStaff.length} of {staff.length} staff members
            </div>
          </div>

        </div>

        {/* Create user form (pop-up) */}
        {showCreateForm && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B2E59]/60 p-4"
            onClick={closeCreateForm}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="create-staff-title"
              className="flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-[#D5E2F0] bg-white shadow-[0_8px_30px_rgba(11,46,89,0.25)]"
              onClick={(e) => e.stopPropagation()}
            >

              {/* Modal header */}
              <div className="flex items-start justify-between bg-[#0B2E59] px-6 py-5">
                <div>
                  <h2 id="create-staff-title" className="text-lg font-bold text-white">
                    Create Staff Account
                  </h2>
                  <p className="mt-1 text-sm text-[#EBF3FC]/80">
                    Register a doctor or laboratory technician.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={closeCreateForm}
                  aria-label="Close"
                  className="rounded-lg p-1 text-white/80 transition hover:bg-white/10 hover:text-white"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    className="h-5 w-5"
                  >
                    <path d="M6 6l12 12M18 6L6 18" />
                  </svg>
                </button>
              </div>

              {/* Modal body */}
              <div className="overflow-y-auto p-6">

                {error && (
                  <p className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                    {error}
                  </p>
                )}

                <form id="create-staff-form" onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                  <input
                    name="fullName"
                    placeholder="Full Name"
                    value={form.fullName}
                    onChange={handleChange}
                    required
                    className={`${inputClass} sm:col-span-2`}
                  />

                  <input
                    type="email"
                    name="email"
                    placeholder="Email"
                    value={form.email}
                    onChange={handleChange}
                    required
                    className={inputClass}
                  />

                  <input
                    type="password"
                    name="password"
                    placeholder="Temporary Password"
                    value={form.password}
                    onChange={handleChange}
                    minLength={8}
                    required
                    className={inputClass}
                  />

                  <input
                    name="employeeId"
                    placeholder="Employee ID"
                    value={form.employeeId}
                    onChange={handleChange}
                    maxLength={50}
                    required
                    className={inputClass}
                  />

                  <input
                    name="medicalLicenseNumber"
                    placeholder="Medical License Number"
                    value={form.medicalLicenseNumber}
                    onChange={handleChange}
                    maxLength={100}
                    required
                    className={inputClass}
                  />

                  <select
                    name="department"
                    value={form.department}
                    onChange={handleChange}
                    required
                    className={`${inputClass} ${form.department === "" ? "text-[#4A607A]/60" : ""}`}
                  >
                    <option value="" disabled>Select Department</option>
                    <option value="Ophthalmology">Ophthalmology</option>
                    <option value="Vitreoretinal Unit">Vitreoretinal Unit</option>
                    <option value="Medical Retina">Medical Retina</option>
                    <option value="Retinal Imaging Unit">Retinal Imaging Unit</option>
                    <option value="Biochemistry">Biochemistry</option>
                  </select>

                  <input
                    type="tel"
                    name="mobileNumber"
                    placeholder="Mobile Number"
                    value={form.mobileNumber}
                    onChange={handleChange}
                    pattern="\+?[0-9\s()-]{7,20}"
                    required
                    className={inputClass}
                  />

                  <select
                    name="role"
                    value={form.role}
                    onChange={handleChange}
                    className={`${inputClass} sm:col-span-2`}
                  >
                    <option value="DOCTOR">Doctor</option>
                    <option value="TECHNICIAN">Laboratory Technician</option>
                  </select>

                </form>
              </div>

              {/* Modal footer */}
              <div className="flex justify-end gap-3 border-t border-[#D5E2F0] bg-[#F6F9FC] px-6 py-4">
                <button
                  type="button"
                  onClick={closeCreateForm}
                  disabled={loading}
                  className="rounded-lg border border-[#D5E2F0] bg-white px-5 py-2.5 font-medium text-[#10243E] transition hover:bg-[#EBF3FC] disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  form="create-staff-form"
                  disabled={loading}
                  className="rounded-lg bg-[#0F52BA] px-5 py-2.5 font-semibold text-white transition hover:bg-[#2B7DE9] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {loading ? "Creating..." : "Create Staff Account"}
                </button>
              </div>

            </div>
          </div>
        )}

      </div>
    </ProtectedRoute>
  );
}