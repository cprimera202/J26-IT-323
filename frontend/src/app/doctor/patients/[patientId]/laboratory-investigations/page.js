"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import {
  createLaboratoryInvestigationRequest,
  getPatientLaboratoryInvestigationRequests
} from "@/services/doctorApi";

const investigations = [
  {
    category: "Diabetes Monitoring",
    tests: [
      { id: "FBS", name: "Fasting Blood Sugar (FBS)", unit: "mg/dL" },
      { id: "RBS", name: "Random Blood Sugar (RBS)", unit: "mg/dL" },
      { id: "HbA1c", name: "HbA1c", unit: "%" },
      { id: "PPBS", name: "Postprandial Blood Sugar (PPBS)", unit: "mg/dL" },
    ],
  },
  {
    category: "Kidney Function",
    tests: [
      { id: "CREATININE", name: "Serum Creatinine", unit: "mg/dL" },
      { id: "EGFR", name: "Estimated GFR (eGFR)", unit: "mL/min/1.73m²" },
      { id: "UACR", name: "Urine Albumin Creatinine Ratio (UACR)", unit: "mg/g" },
    ],
  },
  {
    category: "Lipid Profile",
    tests: [
      { id: "LIPID", name: "Lipid Profile", unit: "Multiple values" },
    ],
  },
];

export default function EssentialInvestigations() {
  const { patientId } = useParams();
  const [showForm, setShowForm] = useState(false);
  const [selected, setSelected] = useState([]);
  const [investigationDate, setInvestigationDate] = useState("");
  const [notes, setNotes] = useState("");
  const [requests, setRequests] = useState([]);
  const [requestsLoading, setRequestsLoading] = useState(true);
  const [requestsError, setRequestsError] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let active = true;

    const loadRequests = async () => {
      try {
        const response = await getPatientLaboratoryInvestigationRequests(patientId);
        if (active) setRequests(response.requests || []);
      } catch (requestError) {
        if (active) {
          setRequestsError(
            requestError.response?.data?.message ||
              "Unable to load this patient's laboratory investigations."
          );
        }
      } finally {
        if (active) setRequestsLoading(false);
      }
    };

    if (patientId) {
      loadRequests();
    }

    return () => {
      active = false;
    };
  }, [patientId]);

  const allTests = investigations.flatMap((group) =>
    group.tests.map((test) => ({ ...test, category: group.category }))
  );

  const openForm = () => {
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  const closeForm = () => {
    if (saving) return;
    setShowForm(false);
    setError("");
  };

  const toggleTest = (id) => {
    setSelected((prev) =>
      prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id]
    );
  };

  const toggleAll = () => {
    setSelected((prev) =>
      prev.length === allTests.length
        ? []
        : allTests.map((test) => test.id)
    );
  };

  const handleSubmit = async () => {
    if (selected.length === 0) {
      setError("Please select at least one investigation.");
      return;
    }

    const parsedInvestigationDate = new Date(
      `${investigationDate}T00:00:00.000Z`
    );
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(investigationDate) ||
      Number.isNaN(parsedInvestigationDate.getTime()) ||
      parsedInvestigationDate.toISOString().slice(0, 10) !== investigationDate
    ) {
      setError("Please enter a valid investigation date.");
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const response = await createLaboratoryInvestigationRequest(patientId, {
        investigationDate,
        investigationIds: selected,
        notes
      });
      setSuccess(response.message);
      setRequests((currentRequests) =>
        [response.request, ...currentRequests].sort((first, second) => {
          const firstDate = new Date(
            first.investigationDate || first.scheduledAt || first.requestedAt || first.createdAt || 0
          ).getTime();
          const secondDate = new Date(
            second.investigationDate || second.scheduledAt || second.requestedAt || second.createdAt || 0
          ).getTime();
          return secondDate - firstDate;
        })
      );
      setSelected([]);
      setNotes("");
      setShowForm(false);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to save the laboratory investigation request."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F9FC] p-4 md:p-8">
      <div className="mx-auto max-w-5xl">

        {/* Header */}
        <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#0B2E59]">
              Laboratory Investigations
            </h1>
            <p className="mt-1 text-sm text-[#4A607A]">
              View this patient&apos;s investigation requests or create a new one.
            </p>
          </div>

          <button
            type="button"
            onClick={openForm}
            className="inline-flex items-center gap-2 rounded-lg bg-[#0F52BA] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#2B7DE9]"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              className="h-4 w-4"
            >
              <path d="M12 5v14M5 12h14" />
            </svg>
            New Request
          </button>
        </div>

        {success && (
          <p role="status" className="mb-5 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
            {success}
          </p>
        )}

        {/* History list */}
        <section className="rounded-xl border border-[#D5E2F0] bg-white p-5 shadow-sm md:p-7">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-[#0B2E59]">
                Patient&apos;s Laboratory Investigation History
              </h2>
              <p className="mt-1 text-sm text-[#4A607A]">
                All laboratory investigation requests for this patient.
              </p>
            </div>
            <span className="rounded-lg bg-[#EBF3FC] px-4 py-2 text-sm font-semibold text-[#0F52BA]">
              {requests.length} Request{requests.length === 1 ? "" : "s"}
            </span>
          </div>

          {requestsError && (
            <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {requestsError}
            </p>
          )}
          {requestsLoading ? (
            <p className="py-6 text-center text-sm text-[#4A607A]">
              Loading laboratory investigations...
            </p>
          ) : requests.length === 0 ? (
            <p className="rounded-lg bg-[#EBF3FC] p-6 text-center text-sm text-[#4A607A]">
              No laboratory investigations have been requested for this patient.
            </p>
          ) : (
            <div className="space-y-4">
              {requests.map((request) => {
                const investigationDateValue =
                  request.investigationDate || request.scheduledAt;
                const dateOnly = investigationDateValue
                  ? String(investigationDateValue).slice(0, 10)
                  : null;

                return (
                  <article
                    key={request._id}
                    className="rounded-lg border border-[#D5E2F0] p-4 transition hover:bg-[#F6F9FC]"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-bold text-[#0F52BA]">
                          Test ID: {request.testId || "Not assigned"}
                        </p>
                        <p className="font-semibold text-[#10243E]">
                          Investigation Date:{" "}
                          {dateOnly
                            ? new Date(`${dateOnly}T00:00:00`).toLocaleDateString()
                            : "Not recorded"}
                        </p>
                        <p className="mt-1 text-sm text-[#4A607A]">
                          Requested by {request.doctorName || "Unknown doctor"}
                          {request.requestedAt &&
                            ` · Requested ${new Date(request.requestedAt).toLocaleString()}`}
                        </p>
                      </div>
                      <span className="rounded-full bg-[#EBF3FC] px-3 py-1 text-xs font-medium text-[#0F52BA]">
                        {request.status || "REQUESTED"}
                      </span>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2">
                      {(request.investigations || []).map((investigation) => (
                        <span
                          key={investigation.id}
                          className="rounded-md bg-[#EBF3FC] px-3 py-2 text-sm text-[#10243E]"
                        >
                          {investigation.name}
                          {investigation.unit ? ` (${investigation.unit})` : ""}
                        </span>
                      ))}
                    </div>

                    {(request.attachments || []).length > 0 && (
                      <div className="mt-4">
                        <p className="text-sm font-medium text-[#10243E]">
                          Patient attachments
                        </p>
                        <ul className="mt-1 space-y-1">
                          {request.attachments.map((attachment) => (
                            <li
                              key={attachment._id || attachment.publicId}
                              className="text-sm text-[#4A607A]"
                            >
                              {attachment.fileName} — sent by{" "}
                              {attachment.senderName || "Patient"}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {request.notes && (
                      <p className="mt-4 whitespace-pre-wrap text-sm text-[#4A607A]">
                        <span className="font-medium text-[#10243E]">Notes: </span>
                        {request.notes}
                      </p>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* New request form (pop-up) */}
      {showForm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B2E59]/60 p-4"
          onClick={closeForm}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="new-request-title"
            className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[#D5E2F0] bg-white shadow-[0_8px_30px_rgba(11,46,89,0.25)]"
            onClick={(e) => e.stopPropagation()}
          >

            {/* Modal header */}
            <div className="flex items-start justify-between bg-[#0B2E59] px-6 py-5">
              <div>
                <h2 id="new-request-title" className="text-lg font-bold text-white">
                  New Investigation Request
                </h2>
                <p className="mt-1 text-sm text-[#EBF3FC]/80">
                  Select essential laboratory tests for the patient.
                </p>
              </div>
              <button
                type="button"
                onClick={closeForm}
                aria-label="Close"
                className="rounded-lg p-1 text-white/80 transition hover:bg-white/10 hover:text-white"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  className="h-5 w-5"
                >
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </div>

            {/* Modal body */}
            <div className="overflow-y-auto p-6">
              {error && (
                <p role="alert" className="mb-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  {error}
                </p>
              )}

              {/* Summary */}
              <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="text-base font-semibold text-[#0B2E59]">
                    Essential Laboratory Tests
                  </h3>
                  <p className="text-sm text-[#4A607A]">
                    Select the required investigations.
                  </p>
                </div>

                <div className="rounded-lg bg-[#EBF3FC] px-4 py-2">
                  <span className="text-sm font-semibold text-[#0F52BA]">
                    {selected.length} / {allTests.length} Selected
                  </span>
                </div>
              </div>

              {/* Select All */}
              <div className="mb-5 flex items-center justify-between rounded-lg border border-[#D5E2F0] bg-[#F6F9FC] p-4">
                <span className="font-medium text-[#10243E]">
                  Select All Investigations
                </span>

                <input
                  type="checkbox"
                  checked={selected.length === allTests.length}
                  onChange={toggleAll}
                  className="h-5 w-5 accent-[#0F52BA]"
                />
              </div>

              {/* Investigation Categories */}
              <div className="space-y-5">
                {investigations.map((group) => (
                  <div
                    key={group.category}
                    className="overflow-hidden rounded-lg border border-[#D5E2F0]"
                  >
                    <div className="border-b border-[#D5E2F0] bg-[#F6F9FC] px-4 py-3">
                      <h4 className="font-semibold text-[#0B2E59]">
                        {group.category}
                      </h4>
                    </div>

                    <div className="divide-y divide-[#D5E2F0]">
                      {group.tests.map((test) => {
                        const isSelected = selected.includes(test.id);

                        return (
                          <label
                            key={test.id}
                            className={`flex cursor-pointer items-center justify-between gap-3 p-4 transition ${
                              isSelected
                                ? "bg-[#EBF3FC]"
                                : "hover:bg-[#F6F9FC]"
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <input
                                type="checkbox"
                                checked={isSelected}
                                onChange={() => toggleTest(test.id)}
                                className="h-5 w-5 accent-[#0F52BA]"
                              />

                              <div>
                                <p className="text-sm font-medium text-[#10243E]">
                                  {test.name}
                                </p>
                                <p className="mt-1 text-xs text-[#4A607A]">
                                  Unit: {test.unit}
                                </p>
                              </div>
                            </div>

                            {isSelected && (
                              <span className="rounded-full bg-[#0F52BA] px-3 py-1 text-xs font-medium text-white">
                                Selected
                              </span>
                            )}
                          </label>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              {/* Request Details */}
              <div className="mt-6 space-y-4">
                <div>
                  <label className="mb-2 block text-sm font-medium text-[#10243E]">
                    Investigation Date
                  </label>
                  <input
                    type="date"
                    required
                    value={investigationDate}
                    onChange={(e) => setInvestigationDate(e.target.value)}
                    className="w-full rounded-lg border border-[#D5E2F0] bg-white px-4 py-3 text-sm text-[#10243E] outline-none transition focus:border-[#0F52BA] focus:ring-2 focus:ring-[#2B7DE9]/30 md:w-64"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-[#10243E]">
                    Doctor&apos;s Notes (Optional)
                  </label>
                  <textarea
                    rows="3"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Enter additional investigation instructions..."
                    className="w-full rounded-lg border border-[#D5E2F0] bg-white p-3 text-sm text-[#10243E] outline-none transition placeholder:text-[#4A607A]/60 focus:border-[#0F52BA] focus:ring-2 focus:ring-[#2B7DE9]/30"
                  />
                </div>
              </div>
            </div>

            {/* Modal footer */}
            <div className="flex flex-col-reverse justify-between gap-3 border-t border-[#D5E2F0] bg-[#F6F9FC] px-6 py-4 sm:flex-row">
              <button
                type="button"
                onClick={() => {
                  setSelected([]);
                  setNotes("");
                }}
                className="rounded-lg border border-[#D5E2F0] bg-white px-5 py-3 text-sm font-medium text-[#4A607A] transition hover:bg-[#EBF3FC] hover:text-[#0B2E59]"
              >
                Clear Selection
              </button>

              <div className="flex flex-col-reverse gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={closeForm}
                  disabled={saving}
                  className="rounded-lg border border-[#D5E2F0] bg-white px-5 py-3 text-sm font-medium text-[#10243E] transition hover:bg-[#EBF3FC] disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={selected.length === 0 || saving}
                  className="rounded-lg bg-[#0F52BA] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#2B7DE9] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving ? "Saving Request..." : "Submit Investigation Request"}
                </button>
              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}