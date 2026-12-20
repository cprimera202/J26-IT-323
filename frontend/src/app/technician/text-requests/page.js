"use client";

import { useCallback, useEffect, useState } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import { getMyFundusRequests } from "@/services/technicianApi";

export default function TechnicianTextRequestsPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadRequests = useCallback(async () => {
    try {
      setError("");
      const result = await getMyFundusRequests();
      setRequests(result.requests || []);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to load your assigned requests."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(loadRequests);
  }, [loadRequests]);

  return (
    <ProtectedRoute allowedRoles={["TECHNICIAN"]}>
      <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-800 sm:px-6">
        <div className="mx-auto max-w-5xl">
          <header className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wider text-orange-600">
                Technician Dashboard
              </p>
              <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
                Assigned Text Requests
              </h1>
              <p className="mt-2 text-sm text-slate-500">
                Fundus imaging requests assigned to you by doctors.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setLoading(true);
                loadRequests();
              }}
              disabled={loading}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
            >
              {loading ? "Refreshing..." : "Refresh"}
            </button>
          </header>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-semibold text-slate-900">
                Fundus Photography
              </h2>
              {!loading && !error && (
                <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-semibold text-blue-700">
                  {requests.length} {requests.length === 1 ? "request" : "requests"}
                </span>
              )}
            </div>

            {loading ? (
              <p role="status" className="py-10 text-center text-sm text-slate-500">
                Loading assigned requests...
              </p>
            ) : error ? (
              <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                <p>{error}</p>
                <button
                  type="button"
                  onClick={() => {
                    setLoading(true);
                    loadRequests();
                  }}
                  className="mt-3 font-semibold underline"
                >
                  Try again
                </button>
              </div>
            ) : requests.length === 0 ? (
              <p className="rounded-xl bg-slate-50 p-8 text-center text-sm text-slate-500">
                No Fundus requests have been assigned to you yet.
              </p>
            ) : (
              <div className="space-y-4">
                {requests.map((request) => (
                  <article
                    key={request._id}
                    className="rounded-xl border border-slate-200 p-4 sm:p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="font-mono text-sm font-bold text-blue-700">
                          Test ID: {request.testId}
                        </p>
                        <h3 className="mt-1 text-lg font-semibold text-slate-900">
                          Fundus Photography · {request.eye}
                        </h3>
                        <p className="mt-1 text-sm text-slate-600">
                          {request.photographyType}
                        </p>
                      </div>
                      <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold capitalize text-amber-800">
                        {request.status}
                      </span>
                    </div>

                    <dl className="mt-4 grid gap-3 border-t border-slate-100 pt-4 text-sm sm:grid-cols-2">
                      <div>
                        <dt className="text-slate-500">Patient</dt>
                        <dd className="mt-0.5 font-medium text-slate-800">
                          {request.patientId?.fullName || "Patient"}
                          {request.patientId?.patientCode
                            ? ` · ${request.patientId.patientCode}`
                            : ""}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-slate-500">Requested by</dt>
                        <dd className="mt-0.5 font-medium text-slate-800">
                          {request.doctorId?.fullName || "Doctor"}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-slate-500">Clinical indication</dt>
                        <dd className="mt-0.5 font-medium text-slate-800">
                          {request.indication}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-slate-500">Pupil dilation</dt>
                        <dd className="mt-0.5 font-medium text-slate-800">
                          {request.dilation}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-slate-500">Priority</dt>
                        <dd className="mt-0.5 font-medium text-slate-800">
                          {request.priority}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-slate-500">Examination date requirement</dt>
                        <dd className="mt-0.5 font-medium text-slate-800">
                          {request.dateCondition === "before" ? "Before " : "On "}
                          {new Date(request.preferredExaminationDate).toLocaleDateString()}
                        </dd>
                      </div>
                    </dl>

                    {request.notes && (
                      <p className="mt-4 whitespace-pre-wrap rounded-lg bg-slate-50 p-3 text-sm text-slate-700">
                        <span className="font-semibold">Doctor&apos;s notes: </span>
                        {request.notes}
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
