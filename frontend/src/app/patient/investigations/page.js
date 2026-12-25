"use client";

import { useEffect, useState } from "react";
import { getMyFundusInvestigationRequests } from "@/services/patientApi";
import FundusAttachmentList from "@/components/investigations/FundusAttachmentList";

const formatDate = (value, includeTime = false) => {
  if (!value) return "Not recorded";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Not recorded";

  return includeTime ? date.toLocaleString() : date.toLocaleDateString();
};

const statusStyles = {
  requested: "bg-amber-50 text-amber-800",
  scheduled: "bg-blue-50 text-blue-800",
  completed: "bg-green-50 text-green-800",
  cancelled: "bg-slate-100 text-slate-600"
};

const priorityStyles = {
  Routine: "text-emerald-700",
  Urgent: "text-amber-700",
  Emergency: "text-red-700"
};

const timeSlotLabels = {
  "08:00-10:00": "8:00 AM – 10:00 AM",
  "12:00-14:00": "12:00 PM – 2:00 PM",
  "15:00-17:00": "3:00 PM – 5:00 PM"
};

export default function PatientInvestigationsPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadRequests = async () => {
      try {
        const response = await getMyFundusInvestigationRequests();
        if (active) setRequests(response.requests || []);
      } catch (requestError) {
        if (active) {
          setError(
            requestError.response?.data?.message ||
              requestError.message ||
              "Unable to load your Fundus requests."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadRequests();
    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-800">
      <div className="mx-auto max-w-5xl">
        <header className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900">Investigations</h1>
          <p className="mt-2 text-sm text-slate-600">
            View the Fundus Photography tests requested for you by your doctor.
          </p>
        </header>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">Fundus Test List</h2>
            {!loading && !error && (
              <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-semibold text-blue-700">
                {requests.length} {requests.length === 1 ? "test" : "tests"}
              </span>
            )}
          </div>

          {loading ? (
            <p role="status" className="py-8 text-center text-sm text-slate-500">
              Loading your Fundus tests...
            </p>
          ) : error ? (
            <p
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              {error}
            </p>
          ) : requests.length === 0 ? (
            <p className="rounded-lg bg-slate-50 p-6 text-center text-sm text-slate-500">
              No Fundus Photography tests have been requested for you yet.
            </p>
          ) : (
            <div className="space-y-3">
              {requests.map((request) => {
                const status = request.status || "requested";

                return (
                  <article
                    key={request._id}
                    className="rounded-xl border border-slate-200 p-4 sm:p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="mb-1 font-mono text-xs font-semibold tracking-wide text-blue-700">
                          Test ID: {request.testId || "Not assigned"}
                        </p>
                        <h3 className="font-semibold text-slate-900">
                          {request.investigation || "Fundus Photography"} ·{" "}
                          {request.eye}
                        </h3>
                        <p className="mt-1 text-sm text-slate-600">
                          {request.photographyType} · {request.indication}
                        </p>
                      </div>
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                          statusStyles[status] || "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {status}
                      </span>
                    </div>

                    <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
                      <div>
                        <dt className="inline text-slate-500">Doctor: </dt>
                        <dd className="inline font-medium text-slate-800">
                          {request.doctorId?.fullName || "Your doctor"}
                        </dd>
                      </div>
                      <div>
                        <dt className="inline text-slate-500">Priority: </dt>
                        <dd
                          className={`inline font-medium ${
                            priorityStyles[request.priority] || "text-slate-800"
                          }`}
                        >
                          {request.priority || "Routine"}
                        </dd>
                      </div>
                      <div>
                        <dt className="inline text-slate-500">
                          Examination date:{" "}
                        </dt>
                        <dd className="inline font-medium text-slate-800">
                          {request.dateCondition === "before" ? "Before " : "On "}
                          {formatDate(request.preferredExaminationDate)}
                        </dd>
                      </div>
                      <div>
                        <dt className="inline text-slate-500">Dilation: </dt>
                        <dd className="inline font-medium text-slate-800">
                          {request.dilation || "Not recorded"}
                        </dd>
                      </div>
                      <div>
                        <dt className="inline text-slate-500">
                          Imaging technician:{" "}
                        </dt>
                        <dd className="inline font-medium text-slate-800">
                          {request.technicianId?.fullName || "Not assigned"}
                        </dd>
                      </div>
                      <div>
                        <dt className="inline text-slate-500">Scheduled date: </dt>
                        <dd className="inline font-medium text-slate-800">
                          {request.scheduledDate
                            ? formatDate(request.scheduledDate)
                            : "Not scheduled yet"}
                        </dd>
                      </div>
                      <div>
                        <dt className="inline text-slate-500">Scheduled time: </dt>
                        <dd className="inline font-medium text-slate-800">
                          {request.timeSlot
                            ? timeSlotLabels[request.timeSlot] || request.timeSlot
                            : "Not scheduled yet"}
                        </dd>
                      </div>
                      <div>
                        <dt className="inline text-slate-500">Requested: </dt>
                        <dd className="inline font-medium text-slate-800">
                          {formatDate(request.createdAt, true)}
                        </dd>
                      </div>
                    </dl>

                    {request.notes && (
                      <p className="mt-3 whitespace-pre-wrap text-sm text-slate-600">
                        <span className="font-medium text-slate-700">Notes: </span>
                        {request.notes}
                      </p>
                    )}
                    <FundusAttachmentList
                      attachments={request.attachments || []}
                      emptyMessage="No documents or images uploaded for this test yet."
                    />
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}