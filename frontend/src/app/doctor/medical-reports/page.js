
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { getPendingMedicalReports } from "@/services/medicalReportApi";

export default function DoctorMedicalReportsPage() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchPendingReports = useCallback(async () => {
    try {
      setError("");

      const result = await getPendingMedicalReports();

      const reportList = Array.isArray(result)
        ? result
        : result.data || result.reports || [];

      setReports(reportList);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load pending reports."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPendingReports();
  }, [fetchPendingReports]);

  return (
    <main className="min-h-screen bg-[#F8FAFC] px-4 py-8 sm:px-6 lg:px-10">

      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">

          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#EA580C]">
              <span className="h-2 w-2 rounded-full bg-[#F97316]" />
              DOCTOR DASHBOARD
            </div>

            <h1 className="text-2xl font-extrabold tracking-tight text-[#0F172A] sm:text-3xl">
              Medical Reports
            </h1>

            <p className="mt-2 text-sm text-[#64748B]">
              Review and approve medical parameters submitted by patients.
            </p>
          </div>

          <button
            onClick={fetchPendingReports}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E2E8F0] bg-white px-5 py-3 text-sm font-bold text-[#334155] shadow-sm transition hover:border-[#FDBA74] hover:bg-[#FFF7ED] disabled:opacity-50"
          >
            <svg
              className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M4 4v5h5M20 20v-5h-5M5.6 9A7 7 0 0118.5 6L20 9M4 15l1.5 3A7 7 0 0018.4 15"
              />
            </svg>
            Refresh Reports
          </button>

        </div>

        {/* Statistics */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2">

          <div className="rounded-2xl border border-[#FED7AA] bg-gradient-to-br from-[#FFF7ED] to-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-[#9A3412]">
                  Pending Reviews
                </p>

                <h2 className="mt-2 text-3xl font-extrabold text-[#0F172A]">
                  {loading ? "—" : reports.length}
                </h2>

                <p className="mt-1 text-xs text-[#78716C]">
                  Reports awaiting your attention
                </p>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFEDD5] text-[#EA580C]">
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8"
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h6l6 6v10a2 2 0 01-2 2zM13 3v6h6" />
                </svg>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-[#64748B]">
                  Review Status
                </p>

                <h2 className="mt-2 text-xl font-extrabold text-[#0F172A]">
                  Requires Attention
                </h2>

                <p className="mt-1 text-xs text-[#94A3B8]">
                  Patient reports awaiting doctor approval
                </p>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F1F5F9] text-[#64748B]">
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8"
                    d="M12 8v4l3 2m6-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </div>

        </div>

        {/* Reports Section */}
        <div className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-sm">

          <div className="flex flex-col justify-between gap-2 border-b border-[#E2E8F0] px-5 py-5 sm:flex-row sm:items-center sm:px-6">

            <div>
              <h2 className="text-lg font-bold text-[#0F172A]">
                Reports Awaiting Review
              </h2>

              <p className="mt-1 text-xs text-[#94A3B8]">
                Review extracted medical information before approval.
              </p>
            </div>

            <span className="w-fit rounded-full bg-[#FFF7ED] px-3 py-1.5 text-xs font-bold text-[#C2410C]">
              {reports.length} Reports
            </span>

          </div>

          <div className="p-5 sm:p-6">

            {/* Loading */}
            {loading && (
              <div className="flex flex-col items-center justify-center py-16">
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#FFEDD5] border-t-[#F97316]" />
                <p className="mt-4 text-sm font-medium text-[#64748B]">
                  Loading medical reports...
                </p>
              </div>
            )}

            {/* Error */}
            {!loading && error && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-center">
                <p className="text-sm font-semibold text-red-600">
                  {error}
                </p>

                <button
                  onClick={fetchPendingReports}
                  className="mt-3 rounded-lg bg-red-600 px-4 py-2 text-sm font-bold text-white hover:bg-red-700"
                >
                  Try Again
                </button>
              </div>
            )}

            {/* Empty State */}
            {!loading && !error && reports.length === 0 && (
              <div className="flex flex-col items-center justify-center py-16 text-center">

                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FFF7ED] text-[#F97316]">
                  <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7"
                      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h6l6 6v10a2 2 0 01-2 2zM13 3v6h6" />
                  </svg>
                </div>

                <h3 className="mt-5 text-lg font-bold text-[#0F172A]">
                  No Pending Reports
                </h3>

                <p className="mt-2 max-w-sm text-sm text-[#64748B]">
                  All submitted medical reports have been reviewed.
                  New reports will appear here when patients submit them.
                </p>

              </div>
            )}

            {/* Report Cards */}
            {!loading && !error && reports.length > 0 && (
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">

                {reports.map((report) => (

                  <div
                    key={report._id}
                    className="group rounded-2xl border border-[#E2E8F0] bg-white p-5 transition duration-200 hover:-translate-y-0.5 hover:border-[#FDBA74] hover:shadow-lg hover:shadow-orange-100/60"
                  >

                    {/* Card Header */}
                    <div className="flex items-start justify-between gap-3">

                      <div className="flex min-w-0 items-center gap-3">

                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#FFF7ED] text-[#EA580C]">
                          <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8"
                              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h6l6 6v10a2 2 0 01-2 2zM13 3v6h6" />
                          </svg>
                        </div>

                        <div className="min-w-0">
                          <h3 className="truncate text-sm font-bold text-[#0F172A]">
                            {report.fileName || "Medical Report"}
                          </h3>

                          <p className="mt-1 text-xs text-[#94A3B8]">
                            Medical Document
                          </p>
                        </div>

                      </div>

                      <span className="shrink-0 rounded-full border border-[#FED7AA] bg-[#FFF7ED] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-[#C2410C]">
                        {report.reviewStatus?.replace("_", " ") || "Pending"}
                      </span>

                    </div>

                    {/* Divider */}
                    <div className="my-5 border-t border-dashed border-[#E2E8F0]" />

                    {/* Details */}
                    <div className="grid grid-cols-2 gap-4">

                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]">
                          Report Date
                        </p>

                        <p className="mt-1.5 text-sm font-bold text-[#334155]">
                          {report.reportDate
                            ? new Date(report.reportDate).toLocaleDateString()
                            : "Not detected"}
                        </p>
                      </div>

                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]">
                          Patient ID
                        </p>

                        <p className="mt-1.5 truncate text-sm font-bold text-[#334155]">
                          {report.patientId?._id || report.patientId || "N/A"}
                        </p>
                      </div>

                    </div>

                    {/* Footer */}
                    <div className="mt-5 flex items-center justify-between border-t border-[#F1F5F9] pt-4">

                      <span className="flex items-center gap-1.5 text-xs font-medium text-[#64748B]">
                        <span className="h-2 w-2 rounded-full bg-[#F97316]" />
                        Awaiting doctor review
                      </span>

                      <Link
                        href={`/doctor/medical-reports/${report._id}`}
                        className="inline-flex items-center gap-2 rounded-xl bg-[#F97316] px-4 py-2.5 text-xs font-bold text-white shadow-sm shadow-orange-200 transition hover:bg-[#EA580C] active:scale-95"
                      >
                        Review Report

                        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                            d="M5 12h14m-6-6l6 6-6 6" />
                        </svg>
                      </Link>

                    </div>

                  </div>

                ))}

              </div>
            )}

          </div>
        </div>

      </div>
    </main>
  );
}
