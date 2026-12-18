
"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

import {
  getMedicalReportById,
  reviewMedicalReport,
} from "@/services/medicalReportApi";

export default function DoctorReviewReportPage() {
  const { id } = useParams();
  const router = useRouter();

  const [report, setReport] = useState(null);
  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [pdfError, setPdfError] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const fetchReport = useCallback(async () => {
    try {
      setError("");

      const result = await getMedicalReportById(id);
      const data = result.data || result.report || result;

      setReport(data);

      setTests(
        (data.tests || []).map((test) => ({
          test_name: test.test_name,
          parameters: (test.parameters || []).map((parameter) => ({
            parameter: parameter.parameter,
            value: parameter.value ?? "",
            unit: parameter.unit ?? "",
            reference_range: parameter.reference_range ?? "",
            status: parameter.status ?? "",
          })),
        }))
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load medical report."
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (id) fetchReport();
  }, [id, fetchReport]);

  const updateParameter = (testIndex, parameterIndex, field, value) => {
    setTests((previousTests) =>
      previousTests.map((test, tIndex) => {
        if (tIndex !== testIndex) return test;

        return {
          ...test,
          parameters: test.parameters.map((parameter, pIndex) => {
            if (pIndex !== parameterIndex) return parameter;

            return {
              ...parameter,
              [field]: value,
            };
          }),
        };
      })
    );
  };

  const handleApprove = async () => {
    if (!window.confirm("Approve all reviewed parameters in this report?")) {
      return;
    }

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const result = await reviewMedicalReport(id, {
        action: "approve",
        tests,
      });

      setMessage(
        result.message || "Medical report approved successfully."
      );

      setTimeout(() => {
        router.push("/doctor/medical-reports");
      }, 1200);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to approve medical report."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleReject = async () => {
    if (!window.confirm("Reject this entire medical report?")) {
      return;
    }

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const result = await reviewMedicalReport(id, {
        action: "reject",
      });

      setMessage(
        result.message || "Medical report rejected successfully."
      );

      setTimeout(() => {
        router.push("/doctor/medical-reports");
      }, 1200);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to reject medical report."
      );
    } finally {
      setSaving(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return "Not detected";

    return new Date(date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F8FAFC]">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#FFEDD5] border-t-[#F97316]" />
          <p className="mt-4 text-sm font-medium text-[#64748B]">
            Loading medical report...
          </p>
        </div>
      </main>
    );
  }

  if (error && !report) {
    return (
      <main className="min-h-screen bg-[#F8FAFC] p-8">
        <div className="mx-auto max-w-4xl rounded-2xl border border-red-200 bg-white p-8 text-center">
          <p className="font-semibold text-red-600">{error}</p>
          <button
            onClick={() => router.back()}
            className="mt-5 rounded-xl bg-[#F97316] px-5 py-3 text-sm font-bold text-white"
          >
            Go Back
          </button>
        </div>
      </main>
    );
  }

  if (!report) {
    return (
      <main className="min-h-screen bg-[#F8FAFC] p-8 text-center">
        Medical report not found.
      </main>
    );
  }

  if (report.reviewStatus !== "pending_review") {
    return (
      <main className="min-h-screen bg-[#F8FAFC] px-4 py-12">
        <div className="mx-auto max-w-2xl rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FFF7ED] text-2xl">
            📄
          </div>

          <h2 className="mt-5 text-xl font-extrabold text-[#0F172A]">
            This report is not waiting for review.
          </h2>

          <p className="mt-3 text-sm text-[#64748B]">
            Current status: {report.reviewStatus}
          </p>

          <button
            onClick={() => router.back()}
            className="mt-6 rounded-xl bg-[#F97316] px-5 py-3 text-sm font-bold text-white hover:bg-[#EA580C]"
          >
            Back to Reports
          </button>
        </div>
      </main>
    );
  }

  const patientName =
    report.patientId?.name ||
    `${report.patientId?.first_name || ""} ${report.patientId?.last_name || ""}`.trim() ||
    "Patient";

  const parameterCount = tests.reduce(
    (total, test) => total + test.parameters.length,
    0
  );

  return (
    <main className="min-h-screen bg-[#F8FAFC] px-4 py-8 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">

        {/* HEADER */}
        <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-widest text-[#EA580C]">
              Doctor Dashboard / Medical Reports
            </p>

            <h1 className="text-2xl font-extrabold tracking-tight text-[#0F172A] sm:text-3xl">
              Review Medical Report
            </h1>

            <p className="mt-2 text-sm text-[#64748B]">
              Verify extracted medical parameters before approval.
            </p>
          </div>

          <button
            onClick={() => router.back()}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E2E8F0] bg-white px-5 py-3 text-sm font-bold text-[#334155] transition hover:border-[#FDBA74] hover:bg-[#FFF7ED]"
          >
            <span>←</span>
            Back to Reports
          </button>
        </div>

        {/* REPORT SUMMARY */}
        <section className="mb-6 overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-sm">

          <div className="flex flex-col justify-between gap-4 border-b border-[#E2E8F0] px-5 py-5 sm:flex-row sm:items-center sm:px-6">
            <div className="flex min-w-0 items-center gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#FFF7ED] text-[#EA580C]">
                <svg className="h-7 w-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h6l6 6v10a2 2 0 01-2 2zM13 3v6h6"
                  />
                </svg>
              </div>

              <div className="min-w-0">
                <h2 className="truncate text-base font-extrabold text-[#0F172A]">
                  {report.fileName || "Medical Report"}
                </h2>
                <p className="mt-1 text-xs text-[#64748B]">
                  Original medical document
                </p>
              </div>
            </div>

            <span className="w-fit rounded-full border border-[#FED7AA] bg-[#FFF7ED] px-3 py-1.5 text-xs font-bold uppercase text-[#C2410C]">
              Pending Review
            </span>
          </div>

          <div className="grid grid-cols-1 gap-5 p-5 sm:grid-cols-3 sm:px-6">

            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#94A3B8]">
                Patient
              </p>
              <p className="mt-2 text-sm font-bold text-[#0F172A]">
                {patientName}
              </p>
            </div>

            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#94A3B8]">
                Report Date
              </p>
              <p className="mt-2 text-sm font-bold text-[#0F172A]">
                {formatDate(report.reportDate)}
              </p>
            </div>

            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#94A3B8]">
                Patient ID
              </p>
              <p className="mt-2 break-all text-sm font-bold text-[#0F172A]">
                {report.patientId?._id || report.patientId}
              </p>
            </div>

          </div>
        </section>

        {/* STATISTICS */}
        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">

          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-[#64748B]">
                  Medical Tests
                </p>
                <h3 className="mt-2 text-2xl font-extrabold text-[#0F172A]">
                  {tests.length}
                </h3>
              </div>
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FFF7ED] text-xl">
                🧪
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-[#64748B]">
                  Extracted Parameters
                </p>
                <h3 className="mt-2 text-2xl font-extrabold text-[#0F172A]">
                  {parameterCount}
                </h3>
              </div>
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#ECFDF5] text-xl">
                📊
              </div>
            </div>
          </div>

        </div>

        {/* PDF PREVIEW */}
        <section className="mb-7 overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-sm">

          <div className="flex flex-col justify-between gap-3 border-b border-[#E2E8F0] px-5 py-5 sm:flex-row sm:items-center sm:px-6">
            <div>
              <h2 className="text-lg font-extrabold text-[#0F172A]">
                Original Medical Document
              </h2>
              <p className="mt-1 text-xs text-[#64748B]">
                Review the uploaded PDF against the extracted information.
              </p>
            </div>

            {report.cloudinaryUrl && (
              <a
                href={report.cloudinaryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#FFF7ED] px-4 py-2.5 text-xs font-bold text-[#C2410C] transition hover:bg-[#FFEDD5]"
              >
                <span>↗</span>
                Open Original PDF
              </a>
            )}
          </div>

          <div className="bg-[#F1F5F9] p-3 sm:p-5">

            {report.cloudinaryUrl ? (
              !pdfError ? (
                <iframe
                  src={report.cloudinaryUrl}
                  title="Original Medical Report PDF"
                  className="block h-[500px] w-full rounded-xl border border-[#E2E8F0] bg-white sm:h-[700px]"
                  onError={() => setPdfError(true)}
                />
              ) : (
                <div className="rounded-xl bg-white p-10 text-center">
                  <p className="text-sm font-semibold text-red-600">
                    Unable to display PDF preview.
                  </p>
                  <a
                    href={report.cloudinaryUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-block font-bold text-[#EA580C] underline"
                  >
                    Open Original PDF
                  </a>
                </div>
              )
            ) : (
              <div className="rounded-xl bg-white p-12 text-center">
                <p className="text-sm font-semibold text-red-600">
                  Cloudinary PDF URL is not available.
                </p>
              </div>
            )}

          </div>
        </section>

        {/* EXTRACTED PARAMETERS */}
        <section className="mb-7 overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-sm">

          <div className="border-b border-[#E2E8F0] px-5 py-5 sm:px-6">
            <h2 className="text-lg font-extrabold text-[#0F172A]">
              Extracted Medical Parameters
            </h2>
            <p className="mt-1 text-sm text-[#64748B]">
              Check and correct the extracted values before approval.
            </p>
          </div>

          <div className="space-y-5 p-5 sm:p-6">

            {tests.length === 0 && (
              <div className="rounded-xl bg-[#F8FAFC] p-8 text-center">
                <p className="text-sm font-semibold text-[#64748B]">
                  No medical parameters were extracted from this report.
                </p>
              </div>
            )}

            {tests.map((test, testIndex) => (
              <div
                key={testIndex}
                className="overflow-hidden rounded-2xl border border-[#E2E8F0]"
              >

                <div className="flex items-center justify-between bg-[#FFF7ED] px-5 py-4">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-[#C2410C]">
                      Medical Test {testIndex + 1}
                    </p>
                    <h3 className="mt-1 text-base font-extrabold text-[#0F172A]">
                      {test.test_name}
                    </h3>
                  </div>

                  <span className="rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-[#C2410C]">
                    {test.parameters.length} Parameters
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 lg:grid-cols-3">

                  {test.parameters.map((parameter, parameterIndex) => (
                    <div
                      key={parameterIndex}
                      className="rounded-xl border border-[#E2E8F0] bg-white p-4 transition hover:border-[#FDBA74]"
                    >

                      <h4 className="mb-4 font-bold text-[#0F172A]">
                        {parameter.parameter}
                      </h4>

                      <div className="space-y-3">

                        <label className="block">
                          <span className="text-xs font-semibold text-[#64748B]">
                            Value
                          </span>
                          <input
                            type="text"
                            value={parameter.value}
                            onChange={(e) =>
                              updateParameter(
                                testIndex,
                                parameterIndex,
                                "value",
                                e.target.value
                              )
                            }
                            className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2.5 text-sm font-semibold text-[#0F172A] outline-none transition focus:border-[#F97316] focus:ring-2 focus:ring-orange-100"
                          />
                        </label>

                        <label className="block">
                          <span className="text-xs font-semibold text-[#64748B]">
                            Unit
                          </span>
                          <input
                            type="text"
                            value={parameter.unit}
                            onChange={(e) =>
                              updateParameter(
                                testIndex,
                                parameterIndex,
                                "unit",
                                e.target.value
                              )
                            }
                            className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2.5 text-sm text-[#0F172A] outline-none transition focus:border-[#F97316] focus:ring-2 focus:ring-orange-100"
                          />
                        </label>

                        <label className="block">
                          <span className="text-xs font-semibold text-[#64748B]">
                            Reference Range
                          </span>
                          <input
                            type="text"
                            value={parameter.reference_range}
                            onChange={(e) =>
                              updateParameter(
                                testIndex,
                                parameterIndex,
                                "reference_range",
                                e.target.value
                              )
                            }
                            className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2.5 text-sm text-[#0F172A] outline-none transition focus:border-[#F97316] focus:ring-2 focus:ring-orange-100"
                          />
                        </label>

                        <label className="block">
                          <span className="text-xs font-semibold text-[#64748B]">
                            Status
                          </span>
                          <input
                            type="text"
                            value={parameter.status}
                            onChange={(e) =>
                              updateParameter(
                                testIndex,
                                parameterIndex,
                                "status",
                                e.target.value
                              )
                            }
                            className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2.5 text-sm font-semibold text-[#0F172A] outline-none transition focus:border-[#F97316] focus:ring-2 focus:ring-orange-100"
                          />
                        </label>

                      </div>
                    </div>
                  ))}

                </div>
              </div>
            ))}

          </div>
        </section>

        {/* NOTIFICATIONS */}
        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-semibold text-red-600">
            {error}
          </div>
        )}

        {message && (
          <div className="mb-5 rounded-xl border border-green-200 bg-green-50 px-5 py-4 text-sm font-semibold text-green-700">
            {message}
          </div>
        )}

        {/* ACTIONS */}
        <section className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-sm sm:p-6">

          <div className="mb-5">
            <h2 className="text-base font-extrabold text-[#0F172A]">
              Review Decision
            </h2>
            <p className="mt-1 text-sm text-[#64748B]">
              Verify the information before making your final decision.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">

            <button
              type="button"
              onClick={handleReject}
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-6 py-3 text-sm font-bold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Reject Entire Report
            </button>

            <button
              type="button"
              onClick={handleApprove}
              disabled={saving || tests.length === 0}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#15803D] px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#166534] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? "Processing..." : "✓ Approve All Parameters"}
            </button>

          </div>

        </section>

      </div>
    </main>
  );
}
