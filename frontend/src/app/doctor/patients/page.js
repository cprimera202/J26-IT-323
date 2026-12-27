"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import ProtectedRoute from "@/components/ProtectedRoute";
import { getMyPatients } from "@/services/doctorApi";

export default function DoctorPatientsPage() {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadPatients = useCallback(async () => {
    const result = await getMyPatients();
    return result.patients || [];
  }, []);

  const fetchPatients = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      setPatients(await loadPatients());
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load your patients."
      );
    } finally {
      setLoading(false);
    }
  }, [loadPatients]);

  useEffect(() => {
    let active = true;

    loadPatients()
      .then((patientList) => {
        if (active) setPatients(patientList);
      })
      .catch((err) => {
        if (active) {
          setError(
            err.response?.data?.message || "Unable to load your patients."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [loadPatients]);

  return (
    <ProtectedRoute allowedRoles={["DOCTOR"]}>
      <main className="min-h-screen bg-[#F8FAFC] px-4 py-8 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="mb-2 text-sm font-semibold text-[#0F52BA]">
                DOCTOR DASHBOARD
              </p>
              <h1 className="text-2xl font-extrabold tracking-tight text-[#0F172A] sm:text-3xl">
                My Patients
              </h1>
              <p className="mt-2 text-sm text-[#64748B]">
                View patients assigned to you.
              </p>
            </div>

            <button
              type="button"
              onClick={fetchPatients}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E2E8F0] bg-white px-5 py-3 text-sm font-bold text-[#334155] shadow-sm transition hover:border-[#93C5FD] hover:bg-[#EFF6FF] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <svg
                className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M4 4v5h5M20 20v-5h-5M5.6 9A7 7 0 0 1 18.5 6L20 9M4 15l1.5 3A7 7 0 0 0 18.4 15"
                />
              </svg>
              Refresh Patients
            </button>
          </div>

          <section className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-5 sm:px-6">
              <div>
                <h2 className="text-lg font-bold text-[#0F172A]">
                  Assigned Patients
                </h2>
                <p className="mt-1 text-xs text-[#64748B]">
                  Patients currently assigned to your care.
                </p>
              </div>
              <span className="rounded-full bg-[#EFF6FF] px-3 py-1.5 text-xs font-bold text-[#1D4ED8]">
                {loading ? "—" : `${patients.length} Patients`}
              </span>
            </div>

            <div className="p-5 sm:p-6">
              {loading && (
                <div className="flex flex-col items-center justify-center py-16">
                  <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#DBEAFE] border-t-[#2563EB]" />
                  <p className="mt-4 text-sm font-medium text-[#64748B]">
                    Loading your patients...
                  </p>
                </div>
              )}

              {!loading && error && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-center">
                  <p className="text-sm font-semibold text-red-600">{error}</p>
                  <button
                    type="button"
                    onClick={fetchPatients}
                    className="mt-3 rounded-lg bg-red-600 px-4 py-2 text-sm font-bold text-white hover:bg-red-700"
                  >
                    Try Again
                  </button>
                </div>
              )}

              {!loading && !error && patients.length === 0 && (
                <div className="py-16 text-center">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#EFF6FF] text-[#2563EB]">
                    <svg
                      className="h-8 w-8"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="1.7"
                        d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2m6-10a4 4 0 1 0 0-8 4 4 0 0 0 0 8m10 10v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"
                      />
                    </svg>
                  </div>
                  <h3 className="mt-5 text-lg font-bold text-[#0F172A]">
                    No Patients Assigned
                  </h3>
                  <p className="mt-2 text-sm text-[#64748B]">
                    Patients assigned to you will appear here.
                  </p>
                </div>
              )}

              {!loading && !error && patients.length > 0 && (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[900px] text-left">
                    <thead>
                      <tr className="border-b border-[#E2E8F0] text-xs uppercase tracking-wider text-[#64748B]">
                        <th className="px-4 py-3 font-semibold">Patient ID</th>
                        <th className="px-4 py-3 font-semibold">NIC</th>
                        <th className="px-4 py-3 font-semibold">Patient</th>
                        <th className="px-4 py-3 font-semibold">Email</th>
                        <th className="px-4 py-3 font-semibold">Phone</th>
                        <th className="px-4 py-3 font-semibold">Added</th>
                        <th className="px-4 py-3 font-semibold">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F1F5F9]">
                      {patients.map((patient) => (
                        <tr key={patient._id} className="hover:bg-[#F8FAFC]">
                          <td className="px-4 py-4 font-mono text-sm font-semibold text-[#1D4ED8]">
                            {patient.patientCode}
                          </td>
                          <td className="px-4 py-4 text-sm text-[#475569]">
                            {patient.nic || "Not provided"}
                          </td>
                          <td className="px-4 py-4 font-semibold text-[#0F172A]">
                            <Link
                               href={`/doctor/patients/${patient._id}/dashboard`}
                              className="text-[#0F52BA] hover:underline"
                            >
                              {patient.fullName}
                            </Link>
                          </td>
                          <td className="px-4 py-4 text-sm text-[#475569]">
                            {patient.email}
                          </td>
                          <td className="px-4 py-4 text-sm text-[#475569]">
                            {patient.phone || "Not provided"}
                          </td>
                          <td className="px-4 py-4 text-sm text-[#475569]">
                            {patient.createdAt
                              ? new Date(patient.createdAt).toLocaleDateString()
                              : "—"}
                          </td>
                          <td className="px-4 py-4">
                            <Link
                              href={`/doctor/patients/${patient._id}/dashboard`}
                              className="inline-flex rounded-lg bg-[#EFF6FF] px-3 py-2 text-xs font-bold text-[#1D4ED8] hover:bg-[#DBEAFE]"
                            >
                              View details
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </section>
        </div>
      </main>
    </ProtectedRoute>
  );
}
