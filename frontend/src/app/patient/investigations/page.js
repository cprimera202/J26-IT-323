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
  requested: "bg-amber-50 text-amber-800 ring-amber-200",
  scheduled: "bg-[#EBF3FC] text-[#0F52BA] ring-[#2B7DE9]/30",
  completed: "bg-green-50 text-green-800 ring-green-200",
  cancelled: "bg-[#F6F9FC] text-[#4A607A] ring-[#D5E2F0]"
};

const priorityStyles = {
  Routine: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  Urgent: "bg-amber-50 text-amber-700 ring-amber-200",
  Emergency: "bg-red-50 text-red-700 ring-red-200"
};

const timeSlotLabels = {
  "08:00-10:00": "8:00 AM – 10:00 AM",
  "12:00-14:00": "12:00 PM – 2:00 PM",
  "15:00-17:00": "3:00 PM – 5:00 PM"
};

function Detail({ label, children }) {
  return (
    <div className="rounded-xl border border-[#D5E2F0] bg-white p-3.5">
      <dt className="text-xs font-semibold uppercase tracking-wide text-[#4A607A]">
        {label}
      </dt>
      <dd className="mt-1 text-sm font-semibold text-[#10243E]">{children}</dd>
    </div>
  );
}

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
    <main className="min-h-screen bg-[#F6F9FC] px-4 py-8 text-[#10243E]">
      <div className="mx-auto max-w-5xl">

        {/* Page header */}
      

        <h2 className="mb-4 text-lg font-semibold text-[#0B2E59]">
          Fundus Test List
        </h2>

        {loading ? (
          <p
            role="status"
            className="rounded-2xl border border-[#D5E2F0] bg-white py-10 text-center text-sm text-[#4A607A]"
          >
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
          <p className="rounded-2xl border border-[#D5E2F0] bg-white p-8 text-center text-sm text-[#4A607A]">
            No Fundus Photography tests have been requested for you yet.
          </p>
        ) : (
          <div className="space-y-6">
            {requests.map((request) => {
              const status = request.status || "requested";

              return (
                <article
                  key={request._id}
                  className="overflow-hidden rounded-2xl border border-[#D5E2F0] bg-white shadow-sm transition hover:shadow-md"
                >
                  {/* Card header */}
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#D5E2F0] border-l-4 border-l-[#0F52BA] bg-[#EBF3FC] px-5 py-4 sm:px-6">
                    <div>
                      <p className="mb-1 font-mono text-xs font-semibold tracking-wide text-[#0F52BA]">
                        Test ID: {request.testId || "Not assigned"}
                      </p>
                      <h3 className="text-lg font-bold text-[#0B2E59]">
                        {request.investigation || "Fundus Photography"} ·{" "}
                        {request.eye}
                      </h3>
                      <p className="mt-1 text-sm text-[#4A607A]">
                        {request.photographyType} · {request.indication}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${
                          priorityStyles[request.priority || "Routine"] ||
                          "bg-[#F6F9FC] text-[#10243E] ring-[#D5E2F0]"
                        }`}
                      >
                        {request.priority || "Routine"}
                      </span>
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ring-1 ring-inset ${
                          statusStyles[status] ||
                          "bg-[#F6F9FC] text-[#4A607A] ring-[#D5E2F0]"
                        }`}
                      >
                        {status}
                      </span>
                    </div>
                  </div>

                  {/* Details */}
                  <div className="border-b border-[#D5E2F0] bg-[#F6F9FC] px-5 py-5 sm:px-6">
                    <h4 className="mb-3 text-xs font-bold uppercase tracking-wide text-[#4A607A]">
                      Test details
                    </h4>
                    <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      <Detail label="Doctor">
                        {request.doctorId?.fullName || "Your doctor"}
                      </Detail>
                      <Detail label="Imaging technician">
                        {request.technicianId?.fullName || "Not assigned"}
                      </Detail>
                      <Detail label="Dilation">
                        {request.dilation || "Not recorded"}
                      </Detail>
                      <Detail label="Examination date">
                        {request.dateCondition === "before" ? "Before " : "On "}
                        {formatDate(request.preferredExaminationDate)}
                      </Detail>
                      <Detail label="Scheduled date">
                        {request.scheduledDate
                          ? formatDate(request.scheduledDate)
                          : "Not scheduled yet"}
                      </Detail>
                      <Detail label="Scheduled time">
                        {request.timeSlot
                          ? timeSlotLabels[request.timeSlot] || request.timeSlot
                          : "Not scheduled yet"}
                      </Detail>
                    </dl>

                    <p className="mt-3 text-xs text-[#4A607A]">
                      Requested on {formatDate(request.createdAt, true)}
                    </p>
                  </div>

                  {/* Notes */}
                  {request.notes && (
                    <div className="border-b border-[#D5E2F0] px-5 py-4 sm:px-6">
                      <h4 className="mb-1 text-xs font-bold uppercase tracking-wide text-[#4A607A]">
                        Notes
                      </h4>
                      <p className="whitespace-pre-wrap text-sm text-[#10243E]">
                        {request.notes}
                      </p>
                    </div>
                  )}

                  {/* Attachments */}
                  <div
                    className="
                      px-5 py-4 text-xs sm:px-6
                      [&_img]:!h-16 [&_img]:!w-16 [&_img]:!max-h-16 [&_img]:!max-w-16
                      [&_img]:rounded-md [&_img]:border [&_img]:border-[#D5E2F0] [&_img]:object-cover
                      [&_li]:!text-xs [&_a]:!text-xs [&_p]:!text-xs [&_span]:!text-xs
                      [&_h3]:!text-xs [&_h4]:!text-xs [&_h5]:!text-xs
                      [&_button]:!px-2 [&_button]:!py-1 [&_button]:!text-xs
                      [&_ul]:!gap-2 [&_ul]:!space-y-1.5
                    "
                  >
                    <FundusAttachmentList
                      attachments={request.attachments || []}
                      emptyMessage="No documents or images uploaded for this test yet."
                    />
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}