
"use client";

import { useState } from "react";
import { uploadMedicalReport } from "@/services/medicalReportApi";

export default function MedicalReportUpload({ onUploadSuccess }) {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleUpload = async (e) => {
    e.preventDefault();

    if (!file) {
      setError("Please select a PDF report.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setMessage("");

      const result = await uploadMedicalReport(file);

      setMessage("Medical report uploaded and processed successfully.");
      setFile(null);
      e.target.reset();

      if (onUploadSuccess) {
        onUploadSuccess(result);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Failed to upload medical report."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.card}>
     

      <form onSubmit={handleUpload}>
        <input
          type="file"
          accept="application/pdf,.pdf"
          onChange={(e) => setFile(e.target.files?.[0] || null)}
          disabled={loading}
        />

        {file && (
          <p style={styles.fileName}>
            Selected file: {file.name}
          </p>
        )}

        <button type="submit" disabled={loading || !file} style={styles.button}>
          {loading ? "Uploading and extracting..." : "Upload Report"}
        </button>
      </form>

      {message && <p style={styles.success}>{message}</p>}
      {error && <p style={styles.error}>{error}</p>}
    </div>
  );
}

const styles = {
  card: {
    background: "#ffffff",
    padding: "24px",
    borderRadius: "12px",
    border: "1px solid #e5e7eb",
    marginBottom: "24px",
  },
  fileName: {
    color: "#475569",
    marginTop: "12px",
  },
  button: {
    display: "block",
    marginTop: "20px",
    padding: "12px 20px",
    background: "#2563eb",
    color: "#ffffff",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
  },
  success: {
    color: "green",
    marginTop: "16px",
  },
  error: {
    color: "red",
    marginTop: "16px",
  },
};
