"use client";

import { useEffect, useState } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import { getMyTreatmentPlans } from "@/services/patientApi";

const formatDate = (value) => {
  if (!value) return "Not scheduled";

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Not scheduled" : date.toLocaleDateString();
};

const statusStyles = {
  Active: "bg-green-50 text-green-700",
  Completed: "bg-[#EBF3FC] text-[#0F52BA]",
  "On Hold": "bg-amber-50 text-amber-700"
};

export default function PatientTreatmentPlansPage() {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadPlans = async () => {
      try {
        const response = await getMyTreatmentPlans();
        if (active) setPlans(response.plans || []);
      } catch (requestError) {
        if (active) {
          setError(
            requestError.response?.data?.message ||
              "Unable to load your treatment plans."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadPlans();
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
              My Treatment Plans
            </h1>
            <p className="mt-2 text-sm text-[#4A607A]">
              View treatment plans created for you by your doctor.
            </p>
          </header>

          <section className="rounded-2xl border border-[#D5E2F0] bg-white p-5 shadow-sm sm:p-7">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-semibold text-[#0B2E59]">
                Treatment Plan List
              </h2>
              {!loading && !error && (
                <span className="rounded-full bg-[#EBF3FC] px-3 py-1 text-sm font-semibold text-[#0F52BA]">
                  {plans.length} {plans.length === 1 ? "plan" : "plans"}
                </span>
              )}
            </div>

            {loading ? (
              <p role="status" className="py-8 text-center text-sm text-[#4A607A]">
                Loading your treatment plans...
              </p>
            ) : error ? (
              <p
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
              >
                {error}
              </p>
            ) : plans.length === 0 ? (
              <p className="rounded-lg bg-[#EBF3FC] p-6 text-center text-sm text-[#4A607A]">
                Your doctor has not created any treatment plans yet.
              </p>
            ) : (
              <div className="space-y-4">
                {plans.map((plan) => (
                  <article
                    key={plan._id}
                    className="rounded-xl border border-[#D5E2F0] p-4 transition hover:bg-[#F6F9FC] sm:p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h3 className="text-lg font-semibold text-[#0B2E59]">
                          {plan.title}
                        </h3>
                        <p className="mt-1 text-sm text-[#4A607A]">
                          {plan.treatmentType} · {plan.affectedEye}
                        </p>
                      </div>
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          statusStyles[plan.status] || "bg-[#EBF3FC] text-[#4A607A]"
                        }`}
                      >
                        {plan.status}
                      </span>
                    </div>

                    <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                      <div className="rounded-lg bg-[#EBF3FC] p-3">
                        <dt className="text-[#4A607A]">Start date</dt>
                        <dd className="mt-1 font-medium text-[#10243E]">
                          {formatDate(plan.startDate)}
                        </dd>
                      </div>
                      <div className="rounded-lg bg-[#EBF3FC] p-3">
                        <dt className="text-[#4A607A]">Next monitoring date</dt>
                        <dd className="mt-1 font-medium text-[#10243E]">
                          {formatDate(plan.nextMonitoringDate)}
                        </dd>
                      </div>
                      <div className="rounded-lg bg-[#EBF3FC] p-3">
                        <dt className="text-[#4A607A]">Doctor</dt>
                        <dd className="mt-1 font-medium text-[#10243E]">
                          {plan.doctorId?.fullName || "Your doctor"}
                        </dd>
                      </div>
                      {plan.monitoringMethods?.length > 0 && (
                        <div className="rounded-lg bg-[#EBF3FC] p-3">
                          <dt className="text-[#4A607A]">Monitoring methods</dt>
                          <dd className="mt-1 font-medium text-[#10243E]">
                            {plan.monitoringMethods.join(", ")}
                          </dd>
                        </div>
                      )}
                    </dl>

                    <div className="mt-4 space-y-3 border-t border-[#D5E2F0] pt-4 text-sm">
                      <div>
                        <h4 className="font-semibold text-[#0B2E59]">
                          Treatment description
                        </h4>
                        <p className="mt-1 whitespace-pre-wrap text-[#4A607A]">
                          {plan.treatmentDescription}
                        </p>
                      </div>
                      {plan.monitoringInstructions && (
                        <div>
                          <h4 className="font-semibold text-[#0B2E59]">
                            Monitoring instructions
                          </h4>
                          <p className="mt-1 whitespace-pre-wrap text-[#4A607A]">
                            {plan.monitoringInstructions}
                          </p>
                        </div>
                      )}
                      {plan.treatmentGoals && (
                        <div>
                          <h4 className="font-semibold text-[#0B2E59]">
                            Treatment goals
                          </h4>
                          <p className="mt-1 whitespace-pre-wrap text-[#4A607A]">
                            {plan.treatmentGoals}
                          </p>
                        </div>
                      )}
                      {plan.doctorEvaluation && (
                        <div>
                          <h4 className="font-semibold text-[#0B2E59]">
                            Doctor&apos;s evaluation
                          </h4>
                          <p className="mt-1 whitespace-pre-wrap text-[#4A607A]">
                            {plan.doctorEvaluation}
                          </p>
                        </div>
                      )}
                    </div>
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