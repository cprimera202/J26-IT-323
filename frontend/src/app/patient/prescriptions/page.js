"use client";

import { useEffect, useState } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import { getMyPrescriptions } from "@/services/patientApi";

const formatDate = (value) => {
  if (!value) return "Not recorded";

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Not recorded" : date.toLocaleDateString();
};

export default function PatientPrescriptionsPage() {
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadPrescriptions = async () => {
      try {
        const response = await getMyPrescriptions();
        if (active) setPrescriptions(response.prescriptions || []);
      } catch (requestError) {
        if (active) {
          setError(
            requestError.response?.data?.message ||
              "Unable to load your prescriptions."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadPrescriptions();
    return () => {
      active = false;
    };
  }, []);

  return (
    <ProtectedRoute allowedRoles={["PATIENT"]}>
      <main className="min-h-screen bg-[#F6F9FC] px-4 py-8 text-[#10243E]">
        <div className="mx-auto max-w-5xl">
          <header className="mb-6">
            <h1 className="text-2xl font-bold text-[#0B2E59]">
              My Prescriptions
            </h1>
            <p className="mt-2 text-sm text-[#4A607A]">
              View prescriptions issued to you by your doctor.
            </p>
          </header>

          <section className="rounded-2xl border border-[#D5E2F0] bg-white p-5 shadow-sm sm:p-7">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-semibold text-[#0B2E59]">
                Issued Prescriptions
              </h2>
              {!loading && !error && (
                <span className="rounded-full bg-[#EBF3FC] px-3 py-1 text-sm font-semibold text-[#0F52BA]">
                  {prescriptions.length}{" "}
                  {prescriptions.length === 1 ? "prescription" : "prescriptions"}
                </span>
              )}
            </div>

            {loading ? (
              <p role="status" className="py-8 text-center text-sm text-[#4A607A]">
                Loading your prescriptions...
              </p>
            ) : error ? (
              <p
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
              >
                {error}
              </p>
            ) : prescriptions.length === 0 ? (
              <p className="rounded-lg bg-[#EBF3FC] p-6 text-center text-sm text-[#4A607A]">
                You do not have any issued prescriptions yet.
              </p>
            ) : (
              <div className="space-y-4">
                {prescriptions.map((prescription) => (
                  <article
                    key={prescription._id}
                    className="rounded-xl border border-[#D5E2F0] p-4 transition hover:bg-[#F6F9FC] sm:p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h3 className="text-lg font-semibold text-[#0B2E59]">
                          Prescription · {formatDate(prescription.prescriptionDate)}
                        </h3>
                        <p className="mt-1 text-sm text-[#4A607A]">
                          Doctor: {prescription.doctorId?.fullName || "Your doctor"}
                        </p>
                        {prescription.diagnosis && (
                          <p className="mt-1 text-sm text-[#4A607A]">
                            Diagnosis: {prescription.diagnosis}
                          </p>
                        )}
                      </div>
                      <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                        Issued
                      </span>
                    </div>

                    <div className="mt-4 space-y-3">
                      {(prescription.medications || []).map((medication, index) => (
                        <section
                          key={`${prescription._id}-${index}`}
                          className="rounded-lg bg-[#EBF3FC] p-4"
                        >
                          <h4 className="font-semibold text-[#0B2E59]">
                            {medication.medicationName}
                            {medication.strength ? ` · ${medication.strength}` : ""}
                          </h4>
                          <dl className="mt-2 grid gap-2 text-sm sm:grid-cols-2">
                            <div>
                              <dt className="inline text-[#4A607A]">Dosage: </dt>
                              <dd className="inline font-medium text-[#10243E]">
                                {medication.dosage}
                              </dd>
                            </div>
                            <div>
                              <dt className="inline text-[#4A607A]">Route: </dt>
                              <dd className="inline font-medium text-[#10243E]">
                                {medication.route}
                              </dd>
                            </div>
                            <div>
                              <dt className="inline text-[#4A607A]">Frequency: </dt>
                              <dd className="inline font-medium text-[#10243E]">
                                {medication.frequency}
                              </dd>
                            </div>
                            <div>
                              <dt className="inline text-[#4A607A]">Duration: </dt>
                              <dd className="inline font-medium text-[#10243E]">
                                {medication.duration}
                              </dd>
                            </div>
                            {medication.quantity && (
                              <div>
                                <dt className="inline text-[#4A607A]">Quantity: </dt>
                                <dd className="inline font-medium text-[#10243E]">
                                  {medication.quantity}
                                </dd>
                              </div>
                            )}
                          </dl>
                          {medication.instructions && (
                            <p className="mt-2 whitespace-pre-wrap text-sm text-[#4A607A]">
                              Instructions: {medication.instructions}
                            </p>
                          )}
                        </section>
                      ))}
                    </div>

                    {prescription.notes && (
                      <p className="mt-4 whitespace-pre-wrap border-t border-[#D5E2F0] pt-3 text-sm text-[#4A607A]">
                        Notes: {prescription.notes}
                      </p>
                    )}
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
    </ProtectedRoute>
  );
}