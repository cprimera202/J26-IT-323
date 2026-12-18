
"use client";

import Link from "next/link";

export default function MedicalReportList({ reports = [] }) {
  if (!reports.length) {
    return <p>No medical reports uploaded yet.</p>;
  }

  return (
    <div style={styles.card}>
      <h2>My Medical Reports</h2>

      {reports.map((report) => (
        <div key={report._id} style={styles.report}>
          <div>
            <h3>{report.fileName}</h3>

            <p>
              Report date:{" "}
              {report.reportDate
                ? new Date(report.reportDate).toLocaleDateString()
                : "Not detected"}
            </p>

            <p>
              Processing: {report.processingStatus}
            </p>

            <p>
              Doctor review: {report.reviewStatus || "not_ready"}
            </p>
          </div>

          <Link
            href={`/patient/medical-reports/${report._id}`}
            style={styles.link}
          >
            View report
          </Link>
        </div>
      ))}
    </div>
  );
}

const styles = {
  card: {
    background: "#ffffff",
    padding: "24px",
    border: "1px solid #e5e7eb",
    borderRadius: "12px",
  },
  report: {
    padding: "16px 0",
    borderBottom: "1px solid #e5e7eb",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "12px",
  },
  link: {
    color: "#2563eb",
    textDecoration: "none",
    fontWeight: "600",
  },
};
