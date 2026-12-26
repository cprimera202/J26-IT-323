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
  Completed: "bg-blue-50 text-blue-700",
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
      <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-800">
        <div className="mx-auto max-w-5xl">
          <header className="mb-6">
            <h1 className="text-2xl font-bold text-slate-900">
              My Treatment Plans
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              View treatment plans created for you by your doctor.
            </p>
          </header>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-semibold">Treatment Plan List</h2>
              {!loading && !error && (
                <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-semibold text-blue-700">
                  {plans.length} {plans.length === 1 ? "plan" : "plans"}
                </span>
              )}
            </div>

            {loading ? (
              <p role="status" className="py-8 text-center text-sm text-slate-500">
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
              <p className="rounded-lg bg-slate-50 p-6 text-center text-sm text-slate-500">
                Your doctor has not created any treatment plans yet.
              </p>
            ) : (
              <div className="space-y-4">
                {plans.map((plan) => (
                  <article
                    key={plan._id}
                    className="rounded-xl border border-slate-200 p-4 sm:p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h3 className="text-lg font-semibold text-slate-900">
                          {plan.title}
                        </h3>
                        <p className="mt-1 text-sm text-slate-600">
                          {plan.treatmentType} · {plan.affectedEye}
                        </p>
                      </div>
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          statusStyles[plan.status] || "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {plan.status}
                      </span>
                    </div>

                    <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
                      <div>
                        <dt className="text-slate-500">Start date</dt>
                        <dd className="mt-1 font-medium text-slate-800">
                          {formatDate(plan.startDate)}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-slate-500">Next monitoring date</dt>
                        <dd className="mt-1 font-medium text-slate-800">
                          {formatDate(plan.nextMonitoringDate)}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-slate-500">Doctor</dt>
                        <dd className="mt-1 font-medium text-slate-800">
                          {plan.doctorId?.fullName || "Your doctor"}
                        </dd>
                      </div>
                      {plan.monitoringMethods?.length > 0 && (
                        <div>
                          <dt className="text-slate-500">Monitoring methods</dt>
                          <dd className="mt-1 font-medium text-slate-800">
                            {plan.monitoringMethods.join(", ")}
                          </dd>
                        </div>
                      )}
                    </dl>

                    <div className="mt-4 space-y-3 border-t border-slate-100 pt-4 text-sm">
                      <div>
                        <h4 className="font-semibold text-slate-700">
                          Treatment description
                        </h4>
                        <p className="mt-1 whitespace-pre-wrap text-slate-600">
                          {plan.treatmentDescription}
                        </p>
                      </div>
                      {plan.monitoringInstructions && (
                        <div>
                          <h4 className="font-semibold text-slate-700">
                            Monitoring instructions
                          </h4>
                          <p className="mt-1 whitespace-pre-wrap text-slate-600">
                            {plan.monitoringInstructions}
                          </p>
                        </div>
                      )}
                      {plan.treatmentGoals && (
                        <div>
                          <h4 className="font-semibold text-slate-700">
                            Treatment goals
                          </h4>
                          <p className="mt-1 whitespace-pre-wrap text-slate-600">
                            {plan.treatmentGoals}
                          </p>
                        </div>
                      )}
                      {plan.doctorEvaluation && (
                        <div>
                          <h4 className="font-semibold text-slate-700">
                            Doctor&apos;s evaluation
                          </h4>
                          <p className="mt-1 whitespace-pre-wrap text-slate-600">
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
