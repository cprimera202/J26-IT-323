"use client";

import { useEffect, useState } from "react";
import {
  getAllPatients,
  getAllDoctors,
  assignDoctor,
  verifyPatient
} from "@/services/adminApi";

export default function AdminPatientsPage() {
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);

  const [selectedDoctors, setSelectedDoctors] = useState({});
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);
  const [verifyingId, setVerifyingId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let active = true;

    const loadPatients = async () => {
      try {
        const [patientData, doctorData] = await Promise.all([
          getAllPatients(),
          getAllDoctors()
        ]);
        if (!active) return;

        const patientList = patientData.patients || [];
        setError("");
        setPatients(patientList);
        setDoctors(doctorData.doctors || []);

        const initialSelections = {};
        patientList.forEach((patient) => {
          initialSelections[patient._id] =
            patient.assignedDoctor?._id ||
            patient.assignedDoctor ||
            "";
        });
        setSelectedDoctors(initialSelections);
      } catch (err) {
        if (!active) return;
        setError(
          err.response?.data?.message ||
          "Failed to load patient information"
        );
      } finally {
        if (active) setLoading(false);
      }
    };

    loadPatients();
    return () => {
      active = false;
    };
  }, []);

  // Handle dropdown change
  const handleDoctorChange = (patientId, doctorId) => {
    setSelectedDoctors((prev) => ({
      ...prev,
      [patientId]: doctorId
    }));

    setSuccess("");
    setError("");
  };

  // Assign or change doctor
  const handleAssignDoctor = async (patientId) => {
    const doctorId = selectedDoctors[patientId];

    if (!doctorId) {
      setError("Please select a doctor");
      return;
    }

    try {
      setSavingId(patientId);
      setError("");
      setSuccess("");

      await assignDoctor(patientId, doctorId);

      const selectedDoctor = doctors.find(
        (doctor) => doctor._id === doctorId
      );

      // Update patient list without reloading the page
      setPatients((prev) =>
        prev.map((patient) =>
          patient._id === patientId
            ? {
                ...patient,
                assignedDoctor: selectedDoctor
              }
            : patient
        )
      );

      setSuccess("Doctor assignment saved successfully.");

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to assign doctor"
      );
    } finally {
      setSavingId(null);
    }
  };

  const handleVerifyPatient = async (patientId) => {
    try {
      setVerifyingId(patientId);
      setError("");
      setSuccess("");

      const response = await verifyPatient(patientId);
      setPatients((prev) =>
        prev.map((patient) =>
          patient._id === patientId
            ? { ...patient, ...response.patient }
            : patient
        )
      );
      setSuccess(response.message || "Patient account verified successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to verify patient account"
      );
    } finally {
      setVerifyingId(null);
    }
  };

  // Search patients
  const filteredPatients = patients.filter((patient) => {
    const searchText = search.toLowerCase();

    return (
      patient.fullName?.toLowerCase().includes(searchText) ||
      patient.patientCode?.toLowerCase().includes(searchText) ||
      patient.email?.toLowerCase().includes(searchText) ||
      patient.phone?.toLowerCase().includes(searchText) ||
      patient.nic?.toLowerCase().includes(searchText)
    );
  });

  const assignedCount = patients.filter(
    (patient) => patient.assignedDoctor
  ).length;

  const unassignedCount = patients.length - assignedCount;
  const pendingCount = patients.filter(
    (patient) => patient.accountStatus !== "VERIFIED"
  ).length;



  return (
    <div className="min-h-screen space-y-6 bg-[#F6F9FC] p-6">

      {/* Page heading */}
      <div>
        <h1 className="text-2xl font-bold text-[#0B2E59]">
          Patient Management
        </h1>

        <p className="mt-1 text-[#4A607A]">
          Verify patient identities and manage doctor assignments.
        </p>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">

        <div className="rounded-xl border border-[#D5E2F0] border-l-4 border-l-[#0F52BA] bg-white p-5 shadow-sm">
          <p className="text-sm text-[#4A607A]">
            Total Patients
          </p>

          <h2 className="mt-2 text-3xl font-bold text-[#0B2E59]">
            {patients.length}
          </h2>
        </div>

        <div className="rounded-xl border border-[#D5E2F0] border-l-4 border-l-green-600 bg-white p-5 shadow-sm">
          <p className="text-sm text-[#4A607A]">
            Assigned Patients
          </p>

          <h2 className="mt-2 text-3xl font-bold text-green-600">
            {assignedCount}
          </h2>
        </div>

        <div className="rounded-xl border border-[#D5E2F0] border-l-4 border-l-orange-500 bg-white p-5 shadow-sm">
          <p className="text-sm text-[#4A607A]">
            Unassigned Patients
          </p>

          <h2 className="mt-2 text-3xl font-bold text-orange-500">
            {unassignedCount}
          </h2>
        </div>

        <div className="rounded-xl border border-[#D5E2F0] border-l-4 border-l-orange-500 bg-white p-5 shadow-sm">
          <p className="text-sm text-[#4A607A]">
            Pending Verification
          </p>

          <h2 className="mt-2 text-3xl font-bold text-orange-500">
            {pendingCount}
          </h2>
        </div>

      </div>

      {/* Messages */}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-green-700">
          {success}
        </div>
      )}

      {/* Patient table */}
      <div className="overflow-hidden rounded-xl border border-[#D5E2F0] bg-white shadow-sm">

        <div className="flex flex-col justify-between gap-4 border-b border-[#D5E2F0] p-5 md:flex-row">

          <div>
            <h2 className="text-lg font-semibold text-[#0B2E59]">
              Registered Patients
            </h2>

            <p className="mt-1 text-sm text-[#4A607A]">
              Review submitted NIC details, verify accounts, and assign doctors.
            </p>
          </div>

          <input
            type="text"
            placeholder="Search patients..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="rounded-lg border border-[#D5E2F0] bg-white px-4 py-2 text-sm text-[#10243E] outline-none transition placeholder:text-[#4A607A]/60 focus:border-[#0F52BA] focus:ring-2 focus:ring-[#2B7DE9]/30 md:w-72"
          />

        </div>

        <div className="overflow-x-auto">

          <table className="w-full text-left text-sm">

            <thead className="bg-[#0B2E59] text-white">
              <tr>
                <th className="px-5 py-4 font-semibold">Patient</th>
                <th className="px-5 py-4 font-semibold">NIC / Date of birth</th>
                <th className="px-5 py-4 font-semibold">Email</th>
                <th className="px-5 py-4 font-semibold">Phone</th>
                <th className="px-5 py-4 font-semibold">Assigned Doctor</th>
                <th className="px-5 py-4 font-semibold">Account</th>
                <th className="px-5 py-4 font-semibold">Assignment</th>
                <th className="px-5 py-4 font-semibold">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#D5E2F0]">

              {filteredPatients.length === 0 ? (

                <tr>
                  <td
                    colSpan="8"
                    className="py-10 text-center text-[#4A607A]"
                  >
                    No patients found.
                  </td>
                </tr>

              ) : (

                filteredPatients.map((patient) => {

                  const currentDoctorId =
                    patient.assignedDoctor?._id ||
                    patient.assignedDoctor ||
                    "";

                  const selectedDoctorId =
                    selectedDoctors[patient._id] ?? currentDoctorId;

                  const isAssigned = Boolean(currentDoctorId);
                  const isVerified = patient.accountStatus === "VERIFIED";

                  const hasChanged =
                    selectedDoctorId !== currentDoctorId;

                  const isSaving = savingId === patient._id;
                  const isVerifying = verifyingId === patient._id;

                  return (
                    <tr
                      key={patient._id}
                      className="transition hover:bg-[#EBF3FC]"
                    >

                      {/* Patient name */}
                      <td className="px-5 py-4">
                        <div className="font-medium text-[#10243E]">
                          {patient.fullName}
                        </div>

                        <div className="mt-1 text-xs text-[#4A607A]">
                          Patient ID:{" "}
                          <span className="font-mono font-semibold text-[#0F52BA]">
                            {patient.patientCode}
                          </span>
                        </div>
                      </td>

                      {/* Submitted identity details for administrator review */}
                      <td className="px-5 py-4 text-[#10243E]">
                        <div>{patient.nic || "Not provided"}</div>
                        <div className="mt-1 text-xs text-[#4A607A]">
                          {patient.dateOfBirth
                            ? new Date(patient.dateOfBirth).toLocaleDateString()
                            : "Date of birth not provided"}
                        </div>
                      </td>

                      {/* Email */}
                      <td className="px-5 py-4 text-[#10243E]">
                        {patient.email}
                      </td>

                      {/* Phone */}
                      <td className="px-5 py-4 text-[#10243E]">
                        {patient.phone || "Not provided"}
                      </td>

                      {/* Doctor dropdown */}
                      <td className="px-5 py-4">

                        <select
                          value={selectedDoctorId}
                          onChange={(e) =>
                            handleDoctorChange(
                              patient._id,
                              e.target.value
                            )
                          }
                          disabled={isSaving || !isVerified || !patient.isActive}
                          className="w-48 rounded-lg border border-[#D5E2F0] bg-white px-3 py-2 text-[#10243E] outline-none transition focus:border-[#0F52BA] focus:ring-2 focus:ring-[#2B7DE9]/30 disabled:cursor-not-allowed disabled:bg-[#F6F9FC] disabled:text-[#4A607A]"
                        >

                          <option value="">
                            Select Doctor
                          </option>

                          {doctors.map((doctor) => (
                            <option
                              key={doctor._id}
                              value={doctor._id}
                            >
                              Dr. {doctor.fullName}
                            </option>
                          ))}

                        </select>

                      </td>

                      {/* Account verification status */}
                      <td className="px-5 py-4">
                        {isVerified ? (
                          <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">
                            Verified
                          </span>
                        ) : (
                          <button
                            onClick={() => handleVerifyPatient(patient._id)}
                            disabled={isVerifying}
                            className="rounded-lg bg-orange-100 px-3 py-1 text-xs font-medium text-orange-800 transition hover:bg-orange-200 disabled:opacity-50"
                          >
                            {isVerifying ? "Verifying..." : "Verify NIC"}
                          </button>
                        )}
                      </td>

                      {/* Assignment status */}
                      <td className="px-5 py-4">
                        {isAssigned ? (
                          <span className="rounded-full bg-[#EBF3FC] px-3 py-1 text-xs font-medium text-[#0F52BA]">
                            Assigned
                          </span>
                        ) : (
                          <span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-medium text-orange-700">
                            Not Assigned
                          </span>
                        )}

                      </td>

                      {/* Assign button */}
                      <td className="px-5 py-4">

                        <button
                          onClick={() =>
                            handleAssignDoctor(patient._id)
                          }
                          disabled={
                            !selectedDoctorId ||
                            !isVerified ||
                            !patient.isActive ||
                            !hasChanged ||
                            isSaving
                          }
                          className="rounded-lg bg-[#0F52BA] px-4 py-2 font-medium text-white transition hover:bg-[#2B7DE9] disabled:cursor-not-allowed disabled:bg-[#D5E2F0] disabled:text-[#4A607A]"
                        >

                          {isSaving
                            ? "Saving..."
                            : isAssigned
                              ? "Change Doctor"
                              : "Assign Doctor"}

                        </button>

                      </td>

                    </tr>
                  );
                })

              )}

            </tbody>

          </table>

        </div>

        {/* Footer */}
        <div className="border-t border-[#D5E2F0] bg-[#F6F9FC] p-4 text-sm text-[#4A607A]">
          Showing {filteredPatients.length} of {patients.length} patients
        </div>

      </div>

    </div>
  );
}