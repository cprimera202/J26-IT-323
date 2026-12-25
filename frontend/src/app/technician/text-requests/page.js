"use client";

import { useCallback, useEffect, useState } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import {
  checkFundusAvailability,
  deleteFundusAttachment,
  getMyFundusRequests,
  scheduleFundusRequest,
  uploadFundusAttachments,
} from "@/services/technicianApi";
import { useAuth } from "@/context/AuthContext";
import FundusAttachmentList from "@/components/investigations/FundusAttachmentList";

/* ---------- scheduling helpers ---------- */

const TIME_SLOTS = [
  { value: "08:00-10:00", label: "8:00 AM – 10:00 AM", endHour: 10 },
  { value: "12:00-14:00", label: "12:00 PM – 2:00 PM", endHour: 14 },
  { value: "15:00-17:00", label: "3:00 PM – 5:00 PM", endHour: 17 },
];
const ALLOWED_ATTACHMENT_TYPES = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
]);
const MAX_ATTACHMENT_FILES = 5;
const MAX_ATTACHMENT_SIZE = 10 * 1024 * 1024;

const toLocalISO = (d) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

const formatDate = (iso) =>
  iso
    ? new Date(iso + "T00:00:00").toLocaleDateString("en-GB", {
        weekday: "short",
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "";

const slotLabel = (value) =>
  TIME_SLOTS.find((s) => s.value === value)?.label || value;

function SchedulePanel({ request, onScheduled }) {
  const requirementDate = String(request.preferredExaminationDate || "").slice(0, 10);
  const today = toLocalISO(new Date());

  // Respect the doctor's requirement: "on" locks the date, "before" caps it.
  const lockedOn = request.dateCondition === "on" && !!requirementDate;
  const minDate = lockedOn ? requirementDate : today;
  const maxDate =
    request.dateCondition === "before" && requirementDate >= today
      ? requirementDate
      : lockedOn
      ? requirementDate
      : undefined;

  const [date, setDate] = useState(lockedOn ? requirementDate : "");
  const [slot, setSlot] = useState("");
  const [availability, setAvailability] = useState("idle"); // idle | checking | available | unavailable | error
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");

  const resetAvailability = () => {
    setAvailability("idle");
    setMessage("");
  };

  const isSlotPast = (s) =>
    date === today && new Date().getHours() >= s.endHour;

  const handleDateChange = (e) => {
    setDate(e.target.value);
    setSlot("");
    resetAvailability();
  };

  const handleSlotSelect = (value) => {
    setSlot(value);
    resetAvailability();
  };

  const handleCheck = async () => {
    try {
      setAvailability("checking");
      setMessage("");
      const result = await checkFundusAvailability({
        requestId: request._id,
        date,
        timeSlot: slot,
      });
      setAvailability(result.available ? "available" : "unavailable");
      setMessage(result.message || "");
    } catch (err) {
      setAvailability("error");
      setMessage(
        err.response?.data?.message || "Unable to check availability."
      );
    }
  };

  const handleSubmit = async () => {
    try {
      setSubmitting(true);
      setMessage("");
      const result = await scheduleFundusRequest(request._id, {
        date,
        timeSlot: slot,
      });
      onScheduled(request._id, result.request);
    } catch (err) {
      setAvailability("error");
      setMessage(
        err.response?.data?.message || "Unable to submit the schedule."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const canCheck = !!date && !!slot && availability !== "checking";
  const canSubmit = availability === "available" && !submitting;

  return (
    <div className="mt-5 rounded-xl border border-blue-100 bg-blue-50/50 p-4 sm:p-5">
      <h4 className="text-sm font-semibold text-slate-900">
        Assign examination date &amp; time slot
      </h4>
      <p className="mt-0.5 text-xs text-slate-500">
        Pick a date, choose a time slot, then check availability before
        submitting.
      </p>

      {/* Date */}
      <div className="mt-4">
        <label
          htmlFor={`date-${request._id}`}
          className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-slate-500"
        >
          Examination date
        </label>
        <input
          id={`date-${request._id}`}
          type="date"
          value={date}
          min={minDate}
          max={maxDate}
          disabled={lockedOn}
          onChange={handleDateChange}
          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/10 disabled:bg-slate-100 disabled:text-slate-600 sm:w-64"
        />
        {requirementDate && (
          <p className="mt-1.5 text-xs text-slate-500">
            Doctor&apos;s requirement:{" "}
            {request.dateCondition === "before" ? "before" : "on"}{" "}
            {formatDate(requirementDate)}
          </p>
        )}
      </div>

      {/* Time slots */}
      <div className="mt-4">
        <p className="mb-1.5 text-xs font-medium uppercase tracking-wide text-slate-500">
          Time slot
        </p>
        <div role="radiogroup" className="grid gap-3 sm:grid-cols-3">
          {TIME_SLOTS.map((s) => {
            const active = slot === s.value;
            const past = isSlotPast(s);
            return (
              <button
                key={s.value}
                type="button"
                role="radio"
                aria-checked={active}
                disabled={!date || past}
                onClick={() => handleSlotSelect(s.value)}
                className={`rounded-xl border px-3.5 py-3 text-left text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-40 ${
                  active
                    ? "border-blue-500 bg-white text-blue-700 ring-4 ring-blue-500/10"
                    : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                }`}
              >
                {s.label}
                {past && (
                  <span className="mt-0.5 block text-xs font-normal text-slate-400">
                    Time has passed
                  </span>
                )}
              </button>
            );
          })}
        </div>
        {!date && (
          <p className="mt-1.5 text-xs text-slate-400">
            Select a date first.
          </p>
        )}
      </div>

      {/* Availability result */}
      {availability === "available" && (
        <div role="status" className="mt-4 rounded-lg bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-800">
          {message || "This slot is available."}
        </div>
      )}
      {availability === "unavailable" && (
        <div role="alert" className="mt-4 rounded-lg bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
          {message || "This slot is not available. Choose another date or time slot."}
        </div>
      )}
      {availability === "error" && (
        <div role="alert" className="mt-4 rounded-lg bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
          {message}
        </div>
      )}

      {/* Actions */}
      <div className="mt-4 flex flex-wrap justify-end gap-3">
        <button
          type="button"
          onClick={handleCheck}
          disabled={!canCheck}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {availability === "checking" ? "Checking..." : "Check availability"}
        </button>
        <button
          type="button"
          onClick={handleSubmit}
          disabled={!canSubmit}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting ? "Submitting..." : "Submit"}
        </button>
      </div>
    </div>
  );
}

/* ---------- page ---------- */

export default function TechnicianTextRequestsPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [pendingFiles, setPendingFiles] = useState({});
  const [attachmentErrors, setAttachmentErrors] = useState({});
  const [uploadingRequestId, setUploadingRequestId] = useState(null);
  const [deletingAttachmentId, setDeletingAttachmentId] = useState(null);
  const { user } = useAuth();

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

  const handleAttachmentSelection = (request, event) => {
    const input = event.currentTarget;
    const selectedFiles = Array.from(input.files || []);
    if (selectedFiles.length === 0) return;

    const currentFiles = pendingFiles[request._id] || [];
    const error = selectedFiles.some(
      (file) => !ALLOWED_ATTACHMENT_TYPES.has(file.type)
    )
      ? "Only PDF, JPG, PNG, and WEBP files are allowed."
      : selectedFiles.some((file) => file.size > MAX_ATTACHMENT_SIZE)
        ? "Each file must be 10 MB or smaller."
        : currentFiles.length + selectedFiles.length > MAX_ATTACHMENT_FILES
          ? `Select no more than ${MAX_ATTACHMENT_FILES} files per submission.`
          : "";

    if (error) {
      setAttachmentErrors((current) => ({ ...current, [request._id]: error }));
      input.value = "";
      return;
    }

    setPendingFiles((current) => ({
      ...current,
      [request._id]: [...(current[request._id] || []), ...selectedFiles],
    }));
    setAttachmentErrors((current) => ({ ...current, [request._id]: "" }));
    input.value = "";
  };

  const submitAttachments = async (request) => {
    const files = pendingFiles[request._id] || [];
    if (files.length === 0) return;

    const formData = new FormData();
    files.forEach((file) => formData.append("files", file));
    setUploadingRequestId(request._id);
    setAttachmentErrors((current) => ({ ...current, [request._id]: "" }));

    try {
      const response = await uploadFundusAttachments(request._id, formData);
      setRequests((current) =>
        current.map((item) =>
          item._id === request._id
            ? {
                ...item,
                attachments: [
                  ...(item.attachments || []),
                  ...(response.attachments || []),
                ],
              }
            : item
        )
      );
      setPendingFiles((current) => ({ ...current, [request._id]: [] }));
    } catch (uploadError) {
      setAttachmentErrors((current) => ({
        ...current,
        [request._id]:
          uploadError.response?.data?.message ||
          "Unable to upload the selected files.",
      }));
    } finally {
      setUploadingRequestId(null);
    }
  };

  const removeAttachment = async (request, attachment) => {
    if (!window.confirm(`Remove "${attachment.fileName}" from this test?`)) {
      return;
    }

    setDeletingAttachmentId(attachment._id);
    setAttachmentErrors((current) => ({ ...current, [request._id]: "" }));
    try {
      await deleteFundusAttachment(request._id, attachment._id);
      setRequests((current) =>
        current.map((item) =>
          item._id === request._id
            ? {
                ...item,
                attachments: (item.attachments || []).filter(
                  (currentAttachment) =>
                    currentAttachment._id !== attachment._id
                ),
              }
            : item
        )
      );
    } catch (deleteError) {
      setAttachmentErrors((current) => ({
        ...current,
        [request._id]:
          deleteError.response?.data?.message ||
          "Unable to remove the uploaded file.",
      }));
    } finally {
      setDeletingAttachmentId(null);
    }
  };

  const handleScheduled = (id, updates) => {
    setRequests((prev) =>
      prev.map((r) => (r._id === id ? { ...r, ...updates } : r))
    );
  };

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

                    <div className="mt-5 rounded-xl border border-slate-200 p-4">
                      <div>
                        <h4 className="text-sm font-semibold text-slate-900">
                          Test documents and images
                        </h4>
                        <p className="mt-1 text-xs text-slate-500">
                          Uploaded files are shared with the doctor and patient.
                        </p>
                      </div>

                      <FundusAttachmentList
                        attachments={request.attachments || []}
                        currentUserId={user?._id || user?.id}
                        onRemove={(attachment) =>
                          removeAttachment(request, attachment)
                        }
                        deletingAttachmentId={deletingAttachmentId}
                        isBusy={
                          uploadingRequestId !== null ||
                          deletingAttachmentId !== null
                        }
                        emptyMessage="No documents or images uploaded for this test yet."
                      />

                      {(pendingFiles[request._id] || []).length > 0 && (
                        <ul className="mt-3 space-y-2 rounded-lg bg-slate-50 p-3">
                          {pendingFiles[request._id].map((file, index) => (
                            <li
                              key={`${file.name}-${file.lastModified}-${index}`}
                              className="flex items-center justify-between gap-3 text-sm"
                            >
                              <span className="truncate text-slate-700">
                                {file.name}
                              </span>
                              <button
                                type="button"
                                disabled={
                                  uploadingRequestId !== null ||
                                  deletingAttachmentId !== null
                                }
                                onClick={() =>
                                  setPendingFiles((current) => ({
                                    ...current,
                                    [request._id]: current[request._id].filter(
                                      (_, fileIndex) => fileIndex !== index
                                    ),
                                  }))
                                }
                                className="shrink-0 text-xs font-semibold text-red-600 hover:text-red-800 disabled:opacity-50"
                              >
                                Remove
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}

                      <label className="mt-4 block text-sm font-medium text-slate-700">
                        {uploadingRequestId === request._id
                          ? "Uploading files..."
                          : "Select PDF or image files"}
                        <input
                          type="file"
                          multiple
                          accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp"
                          disabled={
                            uploadingRequestId !== null ||
                            deletingAttachmentId !== null
                          }
                          onChange={(event) =>
                            handleAttachmentSelection(request, event)
                          }
                          className="mt-2 block w-full rounded-lg border border-slate-300 p-2 text-sm file:mr-3 file:rounded-md file:border-0 file:bg-blue-50 file:px-3 file:py-2 file:font-semibold file:text-blue-700"
                        />
                      </label>
                      <p className="mt-1 text-xs text-slate-500">
                        PDF, JPG, PNG, or WEBP; up to 5 files per submission, 10 MB each.
                      </p>
                      <button
                        type="button"
                        onClick={() => submitAttachments(request)}
                        disabled={
                          !(pendingFiles[request._id] || []).length ||
                          uploadingRequestId !== null ||
                          deletingAttachmentId !== null
                        }
                        className="mt-3 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {uploadingRequestId === request._id
                          ? "Submitting..."
                          : "Submit files"}
                      </button>
                      {attachmentErrors[request._id] && (
                        <p role="alert" className="mt-2 text-sm text-red-700">
                          {attachmentErrors[request._id]}
                        </p>
                      )}
                    </div>

                    {/* Scheduling */}
                    {request.scheduledDate && request.timeSlot ? (
                      <div className="mt-5 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3">
                        <svg
                          className="h-5 w-5 shrink-0 text-emerald-600"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <rect x="3" y="5" width="18" height="16" rx="2" />
                          <path d="M16 3v4M8 3v4M3 10h18" />
                        </svg>
                        <div>
                          <p className="text-xs font-medium text-emerald-700">
                            Examination scheduled
                          </p>
                          <p className="text-sm font-semibold text-emerald-900">
                            {formatDate(String(request.scheduledDate).slice(0, 10))} ·{" "}
                            {slotLabel(request.timeSlot)}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <SchedulePanel
                        request={request}
                        onScheduled={handleScheduled}
                      />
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