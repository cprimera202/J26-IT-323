
"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import ProtectedRoute from "@/components/ProtectedRoute";
import {
  getMyPatients,
  getPatientMedicalHistory,
  savePatientMedicalHistory,
} from "@/services/doctorApi";

import {
  Activity,
  HeartPulse,
  Dna,
  Users,
  Eye,
  AlertTriangle,
  Scissors,
  ClipboardList,
  FileText,
  Stethoscope,
  Upload,
  Save,
  Trash2,
  UserRound,
  Loader2,
} from "lucide-react";

const sections = [
  {
    title: "Diabetes History",
    icon: Activity,
    fields: [
      ["Diabetes Type", "select", ["Type 1", "Type 2", "Gestational", "Other"]],
      ["Diagnosed Date", "date"],
      ["Duration", "text"],
      ["Current Status", "select", ["Active", "Controlled", "Uncontrolled", "Resolved"]],
      ["Medication", "text"],
      ["Additional Details", "textarea"],
    ],
  },
  {
    title: "Hypertension",
    icon: HeartPulse,
    fields: [
      ["Has Hypertension?", "select", ["Yes", "No", "Unknown"]],
      ["Diagnosed Date", "date"],
      ["Blood Pressure", "text"],
      ["Current Status", "select", ["Active", "Controlled", "Uncontrolled"]],
      ["Medication", "text"],
      ["Additional Details", "textarea"],
    ],
  },
  {
    title: "Genetic Diseases",
    icon: Dna,
    fields: [
      ["Disease Name", "text"],
      ["Relationship", "text"],
      ["Diagnosis Details", "textarea"],
    ],
  },
  {
    title: "Family Medical History",
    icon: Users,
    fields: [
      ["Family Member", "select", ["Father", "Mother", "Sibling", "Grandparent", "Other"]],
      ["Medical Condition", "text"],
      ["Details", "textarea"],
    ],
  },
  {
    title: "Previous Eye Diseases",
    icon: Eye,
    fields: [
      ["Eye Condition", "text"],
      ["Affected Eye", "select", ["Right Eye (OD)", "Left Eye (OS)", "Both Eyes"]],
      ["Diagnosed Date", "date"],
      ["Previous Treatment", "text"],
      ["Details", "textarea"],
    ],
  },
  {
    title: "Allergies",
    icon: AlertTriangle,
    fields: [
      ["Allergy Name", "text"],
      ["Allergy Type", "select", ["Drug", "Food", "Environmental", "Other"]],
      ["Reaction", "text"],
      ["Severity", "select", ["Mild", "Moderate", "Severe", "Unknown"]],
    ],
  },
  {
    title: "Previous Surgeries",
    icon: Scissors,
    fields: [
      ["Surgery Name", "text"],
      ["Surgery Date", "date"],
      ["Hospital", "text"],
      ["Affected Eye", "select", ["Right Eye (OD)", "Left Eye (OS)", "Both Eyes", "Not Applicable"]],
      ["Surgeon Name", "text"],
      ["Details", "textarea"],
    ],
  },
  {
    title: "Current Medical Conditions",
    icon: Stethoscope,
    fields: [
      ["Condition Name", "text"],
      ["Diagnosed Date", "date"],
      ["Current Status", "select", ["Active", "Controlled", "Under Treatment", "Resolved"]],
      ["Current Treatment", "text"],
      ["Details", "textarea"],
    ],
  },
  {
    title: "Previous Treatment Plans",
    icon: ClipboardList,
    fields: [
      ["Treatment Name", "text"],
      ["Affected Eye", "select", ["Right Eye (OD)", "Left Eye (OS)", "Both Eyes", "Not Applicable"]],
      ["Start Date", "date"],
      ["End Date", "date"],
      ["Treatment Outcome", "select", ["Completed", "Ongoing", "Discontinued", "Unsuccessful"]],
      ["Details", "textarea"],
    ],
  },
  {
    title: "Important Documents",
    icon: FileText,
    fields: [
      ["Document Name", "text"],
      ["Document Type", "select", ["Medical Report", "Laboratory Report", "Prescription", "Surgery Report", "Other"]],
      ["Document Date", "date"],
      ["Description", "textarea"],
    ],
    upload: true,
  },
  {
    title: "Doctor Notes",
    icon: FileText,
    fields: [
      ["Note Title", "text"],
      ["Note Date", "date"],
      ["Doctor Name", "text"],
      ["Clinical Notes", "textarea"],
      ["Recommendations", "textarea"],
    ],
  },
];

export default function DoctorPatientDetailPage() {
  const { patientId } = useParams();

  const [patient, setPatient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({});
  const [files, setFiles] = useState({});
  const [savedDocuments, setSavedDocuments] = useState([]);
  const [hasSavedHistory, setHasSavedHistory] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [saveSuccess, setSaveSuccess] = useState("");

  useEffect(() => {
    let active = true;

    const loadPatient = async () => {
      try {
        setLoading(true);
        setError("");

        const result = await getMyPatients();

        if (!active) return;

        const patientList = result.patients || [];

        const selectedPatient = patientList.find(
          (item) => String(item._id) === String(patientId)
        );

        if (selectedPatient) {
          setPatient(selectedPatient);
          const historyResult = await getPatientMedicalHistory(patientId);
          if (!active) return;
          const history = historyResult.medicalHistory;
          setFormData(history?.sections || {});
          setSavedDocuments(history?.documents || []);
          setHasSavedHistory(Boolean(history));
        } else {
          setError("Patient not found or not assigned to your care.");
        }
      } catch (err) {
        if (!active) return;

        setError(
          err?.response?.data?.message ||
          "Unable to load patient details."
        );
      } finally {
        if (active) setLoading(false);
      }
    };

    if (patientId) loadPatient();

    return () => {
      active = false;
    };
  }, [patientId]);

  const updateField = (section, field, value) => {
    setFormData((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value,
      },
    }));
  };

  const handleFileChange = (section, selectedFiles) => {
    setFiles((prev) => ({
      ...prev,
      [section]: [
        ...(prev[section] || []),
        ...Array.from(selectedFiles),
      ],
    }));
  };

  const removeFile = (section, index) => {
    setFiles((prev) => ({
      ...prev,
      [section]: prev[section].filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!patient) return;

    setSaving(true);
    setSaveError("");
    setSaveSuccess("");

    try {
      const result = await savePatientMedicalHistory(
        patient._id,
        formData,
        files["Important Documents"] || []
      );
      const history = result.medicalHistory;
      setFormData(history.sections || {});
      setSavedDocuments(history.documents || []);
      setHasSavedHistory(true);
      setFiles({});
      setSaveSuccess(result.message || "Medical history saved successfully.");
    } catch (err) {
      setSaveError(
        err?.response?.data?.message || "Unable to save medical history."
      );
    } finally {
      setSaving(false);
    }
  };

  const renderField = (sectionTitle, field) => {
    const [label, type, options] = field;
    const value = formData[sectionTitle]?.[label] || "";

    const common =
      "w-full rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-3 text-sm text-[#334155] outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

    return (
      <div key={label}>
        <label className="mb-2 block text-sm font-medium text-[#334155]">
          {label}
        </label>

        {type === "select" ? (
          <select
            value={value}
            onChange={(e) =>
              updateField(sectionTitle, label, e.target.value)
            }
            className={common}
          >
            <option value="">Select {label}</option>
            {options.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        ) : type === "textarea" ? (
          <textarea
            rows={3}
            value={value}
            onChange={(e) =>
              updateField(sectionTitle, label, e.target.value)
            }
            placeholder={`Enter ${label.toLowerCase()}...`}
            className={`${common} resize-y`}
          />
        ) : (
          <input
            type={type}
            value={value}
            onChange={(e) =>
              updateField(sectionTitle, label, e.target.value)
            }
            placeholder={
              type === "text" ? `Enter ${label.toLowerCase()}` : ""
            }
            className={common}
          />
        )}
      </div>
    );
  };

  return (
    <ProtectedRoute allowedRoles={["DOCTOR"]}>
      <div className="min-h-screen bg-slate-50 p-4 md:p-8">
        <div className="mx-auto max-w-5xl">

          {/* Page Header */}
          <div className="mb-7">
            <div className="mb-2 text-sm text-slate-500">
              Patients / Patient Records / Medical History
            </div>

            <h1 className="text-2xl font-bold text-[#0F172A]">
              Patient Medical History
            </h1>

            <p className="mt-2 text-sm text-[#64748B]">
              Manage patient&apos;s medical background, previous treatments,
              important documents and clinical notes.
            </p>
          </div>

          {/* Loading */}
          {loading && (
            <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
              <Loader2 className="mx-auto mb-3 animate-spin text-blue-600" size={28} />
              <p className="text-sm text-slate-500">
                Loading patient details...
              </p>
            </div>
          )}

          {/* Error */}
          {!loading && error && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700">
              {error}
            </div>
          )}

          {/* Patient Information + Medical History */}
          {!loading && patient && (
            <>
              {/* Patient Information */}
              <section className="mb-6 rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-sm">
                <div className="mb-5 flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                    <UserRound size={24} />
                  </div>

                  <div>
                    <h2 className="text-lg font-bold text-[#0F172A]">
                      {patient.fullName}
                    </h2>
                    <p className="text-sm text-[#64748B]">
                      Patient ID: {patient.patientCode || patient._id}
                    </p>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Detail label="Full Name" value={patient.fullName} />
                  <Detail label="NIC" value={patient.nic} />
                  <Detail label="Date of Birth" value={formatDate(patient.dateOfBirth)} />
                  <Detail label="Sex" value={patient.sex} />
                  <Detail label="Email" value={patient.email} />
                  <Detail label="Phone" value={patient.phone} />
                  <Detail label="Address" value={patient.address} />
                  <Detail label="Patient ID" value={patient.patientCode} />
                </div>
              </section>

              {/* Medical History Form */}
              <form onSubmit={handleSubmit} className="space-y-6">

                {sections.map((section, index) => {
                  const Icon = section.icon;

                  return (
                    <section
                      key={section.title}
                      className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-sm"
                    >
                      {/* Section Header */}
                      <div className="flex items-center gap-3 border-b border-[#E2E8F0] px-5 py-4 md:px-6">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                          <Icon size={21} />
                        </div>

                        <div>
                          <h2 className="font-bold text-[#0F172A]">
                            {index + 1}. {section.title}
                          </h2>
                          <p className="text-xs text-[#94A3B8]">
                            Enter relevant patient information
                          </p>
                        </div>
                      </div>

                      {/* Fields */}
                      <div className="p-5 md:p-6">
                        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                          {section.fields.map((field) =>
                            renderField(section.title, field)
                          )}
                        </div>

                        {/* Document Upload */}
                        {section.upload && (
                          <div className="mt-6">
                            <label className="mb-2 block text-sm font-medium text-[#334155]">
                              Upload Medical Documents
                            </label>

                            <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-7 transition hover:border-blue-400 hover:bg-blue-50">
                              <Upload size={25} className="mb-3 text-blue-600" />

                              <span className="text-sm font-semibold text-slate-700">
                                Click to upload documents
                              </span>

                              <span className="mt-1 text-xs text-slate-400">
                                PDF, JPG, PNG, DOC, DOCX
                              </span>

                              <input
                                type="file"
                                multiple
                                accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                                className="hidden"
                                onChange={(e) => {
                                  handleFileChange(
                                    section.title,
                                    e.target.files
                                  );
                                  e.target.value = "";
                                }}
                              />
                            </label>

                            {savedDocuments.map((document) => (
                              <div
                                key={document._id}
                                className="mt-3 flex items-center justify-between rounded-lg border border-slate-200 p-3"
                              >
                                <div className="flex min-w-0 items-center gap-2">
                                  <FileText className="shrink-0 text-blue-600" size={19} />
                                  <a
                                    href={document.url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="truncate text-sm text-blue-700 hover:underline"
                                  >
                                    {document.fileName}
                                  </a>
                                </div>
                                <span className="ml-3 shrink-0 text-xs text-slate-500">
                                  Saved
                                </span>
                              </div>
                            ))}

                            {(files[section.title] || []).map((file, i) => (
                              <div
                                key={`${file.name}-${i}`}
                                className="mt-3 flex items-center justify-between rounded-lg border border-slate-200 p-3"
                              >
                                <div className="flex min-w-0 items-center gap-2">
                                  <FileText className="shrink-0 text-blue-600" size={19} />
                                  <span className="truncate text-sm text-slate-700">
                                    {file.name}
                                  </span>
                                </div>

                                <button
                                  type="button"
                                  onClick={() => removeFile(section.title, i)}
                                  className="ml-3 text-red-500 hover:text-red-700"
                                >
                                  <Trash2 size={17} />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </section>
                  );
                })}

                {/* Form Actions */}
                <div className="sticky bottom-0 z-10 flex flex-col justify-end gap-3 border-t border-slate-200 bg-white/95 p-4 backdrop-blur sm:flex-row">
                  {saveError && (
                    <p role="alert" className="self-center text-sm text-red-700">
                      {saveError}
                    </p>
                  )}
                  {saveSuccess && (
                    <p role="status" className="self-center text-sm text-green-700">
                      {saveSuccess}
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setFormData({});
                      setFiles({});
                    }}
                    className="rounded-xl border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    Clear Form
                  </button>

                  <button
                    type="submit"
                    disabled={saving}
                    className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-7 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                  >
                    {saving ? (
                      <Loader2 size={18} className="animate-spin" />
                    ) : (
                      <Save size={18} />
                    )}
                    {saving
                      ? "Saving..."
                      : hasSavedHistory
                        ? "Update Medical History"
                        : "Save Medical History"}
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}

function Detail({ label, value }) {
  return (
    <div className="rounded-xl bg-[#F8FAFC] p-4">
      <dt className="text-xs font-semibold uppercase tracking-wide text-[#64748B]">
        {label}
      </dt>

      <dd className="mt-1 break-words text-sm font-semibold text-[#0F172A]">
        {value || "Not provided"}
      </dd>
    </div>
  );
}

function formatDate(date) {
  return date
    ? new Date(date).toLocaleDateString()
    : "Not provided";
}
