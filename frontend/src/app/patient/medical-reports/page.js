"use client";

import { useCallback, useEffect, useState } from "react";
import MedicalReportUpload from "@/components/medical-reports/MedicalReportUpload";
import MedicalReportList from "@/components/medical-reports/MedicalReportList";
import { getMedicalReports } from "@/services/medicalReportApi";

const STEPS = [
  { title: "Upload", text: "Add your laboratory report" },
  { title: "Extract", text: "Diabetes-related values are read" },
  { title: "Review", text: "Check your results and history" },
];

const CARD =
  "overflow-x-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-lg shadow-slate-200/60 sm:p-7";

export default function PatientMedicalReportsPage() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchReports = useCallback(async () => {
    try {
      setError("");

      const result = await getMedicalReports();

      const reportList = Array.isArray(result)
        ? result
        : result?.reports || [];

      setReports(reportList);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load medical reports."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  const handleRetry = () => {
    setLoading(true);
    fetchReports();
  };

  return (
    <main className="min-h-screen bg-slate-50 px-4 pb-12 pt-8 text-slate-800">
      <div className="mx-auto flex max-w-6xl flex-col gap-6">
       

        <section
          className={`${CARD} border-t-4 border-t-teal-700`}
          aria-labelledby="upload-heading"
        >
          <h2 id="upload-heading" className="mb-4 text-xl font-semibold">
            Upload a new report
          </h2>
          <MedicalReportUpload onUploadSuccess={fetchReports} />
        </section>

        <section className={CARD} aria-labelledby="history-heading">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 id="history-heading" className="text-xl font-semibold">
              Report History
            </h2>
            {!loading && !error && (
              <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800">
                {reports.length} {reports.length === 1 ? "report" : "reports"}
              </span>
            )}
          </div>

          {loading ? (
            <div
              role="status"
              aria-label="Loading reports"
              className="space-y-3"
            >
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-16 animate-pulse rounded-2xl bg-slate-100 motion-reduce:animate-none"
                />
              ))}
            </div>
          ) : error ? (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-red-700"
            >
              <p>{error}</p>
              <button
                type="button"
                onClick={handleRetry}
                className="rounded-full bg-red-700 px-4 py-2 font-semibold text-white transition hover:bg-red-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500"
              >
                Try again
              </button>
            </div>
          ) : (
            <MedicalReportList reports={reports} />
          )}
        </section>

      </div>
    </main>
  );
}