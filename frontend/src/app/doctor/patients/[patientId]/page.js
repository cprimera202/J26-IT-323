
"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import ProtectedRoute from "@/components/ProtectedRoute";
import { getMyPatients } from "@/services/doctorApi";

export default function DoctorPatientDetailPage() {
  const { patientId } = useParams();

  const [patient, setPatient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadPatient = async () => {
      try {
        const result = await getMyPatients();

        if (!active) return;

        const patientList = result.patients || [];

        const selectedPatient = patientList.find(
          (item) => String(item._id) === String(patientId)
        );

        if (selectedPatient) {
          setPatient(selectedPatient);
        } else {
          setError("Patient not found or not assigned to your care.");
        }
      } catch (err) {
        if (!active) return;

        setError(
          err?.response?.data?.message ||
          "Unable to load patient details."
        );
      } finally {
        if (active) setLoading(false);
      }
    };

    loadPatient();

    return () => {
      active = false;
    };
  }, [patientId]);

  return (
    <ProtectedRoute allowedRoles={["DOCTOR"]}>
      <div className="mx-auto max-w-7xl">

        <section className="min-h-[420px] rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-sm sm:p-7">

          {/* Page Header */}
          <div className="mb-6 border-b border-[#E2E8F0] pb-5">
            <h2 className="text-xl font-bold text-[#0F172A]">
              Patient Details
            </h2>

            <p className="mt-1 text-sm text-[#64748B]">
              View patient's personal information.
            </p>
          </div>

          {/* Loading */}
          {loading && (
            <p className="py-12 text-center text-sm text-[#64748B]">
              Loading patient details...
            </p>
          )}

          {/* Error */}
          {!loading && error && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700">
              {error}
            </div>
          )}

          {/* Patient Information */}
          {!loading && patient && (
            <div className="grid gap-4 sm:grid-cols-2">

              <Detail
                label="Patient ID"
                value={patient.patientCode}
              />

              <Detail
                label="Full Name"
                value={patient.fullName}
              />

              <Detail
                label="NIC"
                value={patient.nic}
              />

              <Detail
                label="Date of Birth"
                value={formatDate(patient.dateOfBirth)}
              />

              <Detail
                label="Sex"
                value={patient.sex}
              />

              <Detail
                label="Email"
                value={patient.email}
              />

              <Detail
                label="Phone"
                value={patient.phone}
              />

              <Detail
                label="Address"
                value={patient.address}
              />

            </div>
          )}

        </section>
      </div>
    </ProtectedRoute>
  );
}

function Detail({ label, value }) {
  return (
    <div className="rounded-xl bg-[#F8FAFC] p-4">
      <dt className="text-xs font-semibold uppercase tracking-wide text-[#64748B]">
        {label}
      </dt>

      <dd className="mt-1 break-words text-sm font-semibold text-[#0F172A]">
        {value || "Not provided"}
      </dd>
    </div>
  );
}

function formatDate(date) {
  return date
    ? new Date(date).toLocaleDateString()
    : "Not provided";
}
