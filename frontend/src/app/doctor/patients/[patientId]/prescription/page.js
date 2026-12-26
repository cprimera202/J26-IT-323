
"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import ProtectedRoute from "@/components/ProtectedRoute";
import {
  createPatientPrescription,
  deletePatientPrescription,
  getPatientPrescriptions,
  updatePatientPrescription,
} from "@/services/doctorApi";

const createEmptyMedication = () => ({
  medicationName: "",
  strength: "",
  dosage: "",
  route: "Oral",
  frequency: "Once daily",
  duration: "",
  quantity: "",
  instructions: "",
});

export default function CreatePrescriptionPage() {
  const params = useParams();
  const router = useRouter();

  const patientId = params.patientId;
  const treatmentPlanId = params.treatmentPlanId;

  const [prescriptionDate, setPrescriptionDate] = useState(
    new Date().toLocaleDateString("en-CA")
  );

  const [diagnosis, setDiagnosis] = useState("");
  const [notes, setNotes] = useState("");

  const [medications, setMedications] = useState([
    createEmptyMedication(),
  ]);

  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [prescriptions, setPrescriptions] = useState([]);
  const [loadingPrescriptions, setLoadingPrescriptions] = useState(true);
  const [editingPrescriptionId, setEditingPrescriptionId] = useState("");
  const [deletingPrescriptionId, setDeletingPrescriptionId] = useState("");
  const [pageError, setPageError] = useState("");
  const [formError, setFormError] = useState("");
  const [feedback, setFeedback] = useState("");

  const loadPrescriptions = useCallback(async () => {
    try {
      const response = await getPatientPrescriptions(patientId);
      setPrescriptions(response.prescriptions || []);
      setPageError("");
    } catch (error) {
      setPageError(
        error.response?.data?.message || "Unable to load prescriptions."
      );
    } finally {
      setLoadingPrescriptions(false);
    }
  }, [patientId]);

  useEffect(() => {
    let active = true;

    const loadInitialPrescriptions = async () => {
      try {
        const response = await getPatientPrescriptions(patientId);
        if (active) {
          setPrescriptions(response.prescriptions || []);
          setPageError("");
        }
      } catch (error) {
        if (active) {
          setPageError(
            error.response?.data?.message || "Unable to load prescriptions."
          );
        }
      } finally {
        if (active) setLoadingPrescriptions(false);
      }
    };

    loadInitialPrescriptions();
    return () => {
      active = false;
    };
  }, [patientId]);

  // Input styles
  const inputClass =
    "w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  const labelClass =
    "mb-2 block text-sm font-semibold text-gray-700";

  // Update medication
  const updateMedication = (index, field, value) => {
    setMedications((prev) =>
      prev.map((med, i) =>
        i === index
          ? { ...med, [field]: value }
          : med
      )
    );
  };

  // Add medication
  const addMedication = () => {
    setMedications((prev) => [
      ...prev,
      createEmptyMedication(),
    ]);
  };

  // Remove medication
  const removeMedication = (index) => {
    setMedications((prev) =>
      prev.filter((_, i) => i !== index)
    );

    setErrors({});
  };

  // Validation
  const validateForm = () => {
    const newErrors = {};

    if (!prescriptionDate) {
      newErrors.prescriptionDate =
        "Prescription date is required";
    }

    if (medications.length === 0) {
      newErrors.medications =
        "At least one medication is required";
    }

    medications.forEach((med, index) => {
      if (!med.medicationName.trim()) {
        newErrors[`medicationName_${index}`] =
          "Medication name is required";
      }

      if (!med.dosage.trim()) {
        newErrors[`dosage_${index}`] =
          "Dosage is required";
      }

      if (!med.duration.trim()) {
        newErrors[`duration_${index}`] =
          "Duration is required";
      }

      if (!med.frequency) {
        newErrors[`frequency_${index}`] =
          "Frequency is required";
      }
    });

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  // Submit prescription
  const handleSubmit = async (e, status) => {
    e.preventDefault();

    if (!validateForm()) return;

    setSaving(true);
    setFormError("");
    setFeedback("");

    const payload = {
      prescriptionDate,
      diagnosis,
      medications,
      notes,
      status,
      ...(treatmentPlanId ? { treatmentPlanId } : {}),
    };

    try {
      if (editingPrescriptionId) {
        await updatePatientPrescription(
          patientId,
          editingPrescriptionId,
          payload
        );
        setFeedback("Prescription updated successfully.");
      } else {
        await createPatientPrescription(patientId, payload);
        setFeedback(
          `Prescription ${status === "Draft" ? "saved as draft" : "issued"} successfully.`
        );
      }

      resetForm();
      await loadPrescriptions();
    } catch (error) {
      setFormError(
        error.response?.data?.message || "Unable to save the prescription."
      );
    } finally {
      setSaving(false);
    }
  };

  const resetForm = () => {
    setEditingPrescriptionId("");
    setPrescriptionDate(new Date().toLocaleDateString("en-CA"));
    setDiagnosis("");
    setNotes("");
    setMedications([createEmptyMedication()]);
    setErrors({});
    setFormError("");
  };

  const handleEdit = (prescription) => {
    setEditingPrescriptionId(prescription._id);
    setPrescriptionDate(
      prescription.prescriptionDate
        ? new Date(prescription.prescriptionDate).toISOString().slice(0, 10)
        : ""
    );
    setDiagnosis(prescription.diagnosis || "");
    setNotes(prescription.notes || "");
    setMedications(
      prescription.medications?.length
        ? prescription.medications.map((medication) => ({
            ...createEmptyMedication(),
            ...medication,
          }))
        : [createEmptyMedication()]
    );
    setErrors({});
    setFormError("");
    setFeedback("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (prescriptionId) => {
    if (!window.confirm("Delete this prescription? This cannot be undone.")) {
      return;
    }

    setDeletingPrescriptionId(prescriptionId);
    setPageError("");
    setFeedback("");

    try {
      await deletePatientPrescription(patientId, prescriptionId);
      if (editingPrescriptionId === prescriptionId) resetForm();
      setFeedback("Prescription deleted successfully.");
      await loadPrescriptions();
    } catch (error) {
      setPageError(
        error.response?.data?.message || "Unable to delete the prescription."
      );
    } finally {
      setDeletingPrescriptionId("");
    }
  };

  return (
    <ProtectedRoute allowedRoles={["DOCTOR"]}>
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">

      <div className="mx-auto max-w-5xl">

        {/* PAGE HEADER */}
        <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

          <div>
            <div className="mb-2 flex flex-wrap items-center gap-2 text-sm text-gray-500">
              <span>Patients</span>
              <span>/</span>
              <span>Treatment Plan</span>
              <span>/</span>
              <span className="font-medium text-blue-600">
                Prescription
              </span>
            </div>

            <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
              {editingPrescriptionId ? "Edit Prescription" : "Prescriptions"}
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              Create and manage prescriptions for this patient.
            </p>
          </div>

          <button
            type="button"
            onClick={() => router.back()}
            className="rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-100"
          >
            Back
          </button>

        </div>

        <section className="mb-6 rounded-xl border border-gray-200 bg-white p-5 sm:p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                Existing Prescriptions
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Review, edit, or delete prescriptions for this patient.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setLoadingPrescriptions(true);
                loadPrescriptions();
              }}
              disabled={loadingPrescriptions}
              className="rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-60"
            >
              {loadingPrescriptions ? "Refreshing..." : "Refresh"}
            </button>
          </div>

          {pageError && (
            <p
              role="alert"
              className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
            >
              {pageError}
            </p>
          )}
          {feedback && (
            <p
              role="status"
              className="mb-4 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700"
            >
              {feedback}
            </p>
          )}
          {loadingPrescriptions ? (
            <p role="status" className="py-6 text-center text-sm text-gray-500">
              Loading prescriptions...
            </p>
          ) : prescriptions.length === 0 ? (
            <p className="rounded-lg bg-gray-50 p-6 text-center text-sm text-gray-500">
              No prescriptions have been created for this patient yet.
            </p>
          ) : (
            <div className="space-y-4">
              {prescriptions.map((prescription) => (
                <article
                  key={prescription._id}
                  className="rounded-xl border border-gray-200 p-4 sm:p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="font-semibold text-gray-900">
                        Prescription · {prescription.prescriptionDate
                          ? new Date(prescription.prescriptionDate).toLocaleDateString()
                          : "Date not set"}
                      </h3>
                      <p className="mt-1 text-sm text-gray-600">
                        {prescription.diagnosis || "No diagnosis provided"}
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        prescription.status === "Issued"
                          ? "bg-green-50 text-green-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {prescription.status}
                    </span>
                  </div>

                  <div className="mt-4 space-y-2">
                    {(prescription.medications || []).map((medication, index) => (
                      <div
                        key={`${prescription._id}-${index}`}
                        className="rounded-lg bg-gray-50 p-3 text-sm"
                      >
                        <p className="font-semibold text-gray-800">
                          {medication.medicationName}
                          {medication.strength ? ` · ${medication.strength}` : ""}
                        </p>
                        <p className="mt-1 text-gray-600">
                          {medication.dosage} · {medication.route} ·{" "}
                          {medication.frequency} · {medication.duration}
                          {medication.quantity ? ` · Qty: ${medication.quantity}` : ""}
                        </p>
                        {medication.instructions && (
                          <p className="mt-1 whitespace-pre-wrap text-gray-600">
                            {medication.instructions}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                  {prescription.notes && (
                    <p className="mt-3 whitespace-pre-wrap text-sm text-gray-600">
                      Notes: {prescription.notes}
                    </p>
                  )}

                  <div className="mt-4 flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleEdit(prescription)}
                      className="rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(prescription._id)}
                      disabled={deletingPrescriptionId === prescription._id}
                      className="rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-60"
                    >
                      {deletingPrescriptionId === prescription._id
                        ? "Deleting..."
                        : "Delete"}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <form
          onSubmit={(e) => handleSubmit(e, "Issued")}
          className="space-y-6"
        >

          {/* PRESCRIPTION INFORMATION */}
          <section className="rounded-xl border border-gray-200 bg-white p-5 sm:p-6">

            <div className="mb-5 flex items-center gap-3">

              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5l5 5v11a2 2 0 01-2 2z" />
                </svg>
              </div>

              <div>
                <h2 className="font-bold text-gray-900">
                  {editingPrescriptionId
                    ? "Update Prescription"
                    : "New Prescription Information"}
                </h2>

                <p className="text-xs text-gray-500">
                  Prescription and patient references
                </p>
              </div>

            </div>

            <div className="grid gap-5 sm:grid-cols-2">

             

              <div>
                <label className={labelClass}>
                  Treatment Plan ID (optional)
                </label>

                <input
                  value={treatmentPlanId || ""}
                  readOnly
                  className={`${inputClass} bg-gray-50`}
                />
              </div>

              <div>
                <label className={labelClass}>
                  Prescription Date *
                </label>

                <input
                  type="date"
                  value={prescriptionDate}
                  onChange={(e) =>
                    setPrescriptionDate(e.target.value)
                  }
                  className={inputClass}
                />

                {errors.prescriptionDate && (
                  <p className="mt-1 text-xs text-red-500">
                    {errors.prescriptionDate}
                  </p>
                )}
              </div>

              <div>
                <label className={labelClass}>
                  Related Diagnosis
                </label>

                <input
                  value={diagnosis}
                  onChange={(e) => setDiagnosis(e.target.value)}
                  placeholder="Enter diagnosis"
                  className={inputClass}
                />
              </div>

            </div>

          </section>

          {/* MEDICATIONS */}
          <section className="rounded-xl border border-gray-200 bg-white p-5 sm:p-6">

            <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">

              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Medications
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Add one or more drugs to this prescription.
                </p>
              </div>

              <button
                type="button"
                onClick={addMedication}
                className="flex items-center justify-center gap-2 rounded-lg bg-blue-50 px-4 py-2.5 text-sm font-semibold text-blue-700 transition hover:bg-blue-100"
              >
                <span className="text-lg">+</span>
                Add Drug
              </button>

            </div>

            {errors.medications && (
              <p className="mb-4 text-sm text-red-500">
                {errors.medications}
              </p>
            )}

            <div className="space-y-5">

              {medications.map((med, index) => (

                <div
                  key={index}
                  className="rounded-xl border border-gray-200 bg-gray-50 p-4 sm:p-5"
                >

                  {/* DRUG HEADER */}
                  <div className="mb-5 flex items-center justify-between">

                    <div className="flex items-center gap-3">

                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-100 text-sm font-bold text-blue-700">
                        {String(index + 1).padStart(2, "0")}
                      </div>

                      <div>
                        <h3 className="font-semibold text-gray-800">
                          Drug {index + 1}
                        </h3>

                        <p className="text-xs text-gray-500">
                          Medication details
                        </p>
                      </div>

                    </div>

                    {medications.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeMedication(index)}
                        className="rounded-lg px-3 py-2 text-sm font-medium text-red-500 transition hover:bg-red-50"
                      >
                        Remove
                      </button>
                    )}

                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">

                    {/* MEDICATION NAME */}
                    <div>
                      <label className={labelClass}>
                        Medication Name *
                      </label>

                      <input
                        value={med.medicationName}
                        onChange={(e) =>
                          updateMedication(
                            index,
                            "medicationName",
                            e.target.value
                          )
                        }
                        placeholder="Enter drug name"
                        className={inputClass}
                      />

                      {errors[`medicationName_${index}`] && (
                        <p className="mt-1 text-xs text-red-500">
                          {errors[`medicationName_${index}`]}
                        </p>
                      )}
                    </div>

                    {/* STRENGTH */}
                    <div>
                      <label className={labelClass}>
                        Strength
                      </label>

                      <input
                        value={med.strength}
                        onChange={(e) =>
                          updateMedication(
                            index,
                            "strength",
                            e.target.value
                          )
                        }
                        placeholder="e.g. 500 mg"
                        className={inputClass}
                      />
                    </div>

                    {/* DOSAGE */}
                    <div>
                      <label className={labelClass}>
                        Dosage *
                      </label>

                      <input
                        value={med.dosage}
                        onChange={(e) =>
                          updateMedication(
                            index,
                            "dosage",
                            e.target.value
                          )
                        }
                        placeholder="e.g. 1 tablet"
                        className={inputClass}
                      />

                      {errors[`dosage_${index}`] && (
                        <p className="mt-1 text-xs text-red-500">
                          {errors[`dosage_${index}`]}
                        </p>
                      )}
                    </div>

                    {/* ROUTE */}
                    <div>
                      <label className={labelClass}>
                        Route of Administration
                      </label>

                      <select
                        value={med.route}
                        onChange={(e) =>
                          updateMedication(
                            index,
                            "route",
                            e.target.value
                          )
                        }
                        className={inputClass}
                      >
                        <option value="Oral">Oral</option>
                        <option value="Topical">Topical</option>
                        <option value="Intravitreal">Intravitreal</option>
                        <option value="Intravenous">Intravenous</option>
                        <option value="Intramuscular">Intramuscular</option>
                        <option value="Subcutaneous">Subcutaneous</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>

                    {/* FREQUENCY */}
                    <div>
                      <label className={labelClass}>
                        Frequency *
                      </label>

                      <select
                        value={med.frequency}
                        onChange={(e) =>
                          updateMedication(
                            index,
                            "frequency",
                            e.target.value
                          )
                        }
                        className={inputClass}
                      >
                        <option value="Once daily">Once daily</option>
                        <option value="Twice daily">Twice daily</option>
                        <option value="Three times daily">Three times daily</option>
                        <option value="Four times daily">Four times daily</option>
                        <option value="Weekly">Weekly</option>
                        <option value="Monthly">Monthly</option>
                        <option value="As directed">As directed</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>

                    {/* DURATION */}
                    <div>
                      <label className={labelClass}>
                        Duration *
                      </label>

                      <input
                        value={med.duration}
                        onChange={(e) =>
                          updateMedication(
                            index,
                            "duration",
                            e.target.value
                          )
                        }
                        placeholder="e.g. 7 days"
                        className={inputClass}
                      />

                      {errors[`duration_${index}`] && (
                        <p className="mt-1 text-xs text-red-500">
                          {errors[`duration_${index}`]}
                        </p>
                      )}
                    </div>

                    {/* QUANTITY */}
                    <div>
                      <label className={labelClass}>
                        Quantity
                      </label>

                      <input
                        value={med.quantity}
                        onChange={(e) =>
                          updateMedication(
                            index,
                            "quantity",
                            e.target.value
                          )
                        }
                        placeholder="Enter quantity"
                        className={inputClass}
                      />
                    </div>

                    {/* INSTRUCTIONS */}
                    <div className="sm:col-span-2">

                      <label className={labelClass}>
                        Drug Instructions
                      </label>

                      <textarea
                        rows={3}
                        value={med.instructions}
                        onChange={(e) =>
                          updateMedication(
                            index,
                            "instructions",
                            e.target.value
                          )
                        }
                        placeholder="Enter instructions for this drug..."
                        className={inputClass}
                      />

                    </div>

                  </div>

                </div>

              ))}

            </div>

            {/* ADD DRUG BOTTOM */}
            <button
              type="button"
              onClick={addMedication}
              className="mt-5 w-full rounded-lg border border-dashed border-blue-300 py-3 text-sm font-semibold text-blue-600 transition hover:bg-blue-50"
            >
              + Add Another Drug
            </button>

          </section>

          {/* ADDITIONAL NOTES */}
          <section className="rounded-xl border border-gray-200 bg-white p-5 sm:p-6">

            <h2 className="mb-4 text-lg font-bold text-gray-900">
              Additional Prescription Notes
            </h2>

            <textarea
              rows={4}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Enter additional prescription instructions or precautions..."
              className={inputClass}
            />

          </section>

          {/* PRESCRIPTION SUMMARY */}
          <section className="rounded-xl border border-blue-100 bg-blue-50 p-5">

            <h3 className="mb-3 font-bold text-gray-900">
              Prescription Summary
            </h3>

            <div className="grid gap-4 sm:grid-cols-3">

              <div>
                <p className="text-xs text-gray-500">
                  Total Drugs
                </p>
                <p className="mt-1 text-xl font-bold text-blue-700">
                  {medications.length}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">
                  Prescription Date
                </p>
                <p className="mt-1 font-semibold text-gray-800">
                  {prescriptionDate || "Not selected"}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">
                  Treatment Plan
                </p>
                <p className="mt-1 font-semibold text-gray-800">
                  {treatmentPlanId || "N/A"}
                </p>
              </div>

            </div>

          </section>

          {/* ACTION BUTTONS */}
          <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">

            <button
              type="button"
              onClick={() => {
                if (editingPrescriptionId) {
                  resetForm();
                } else {
                  router.back();
                }
              }}
              className="rounded-lg border border-gray-200 bg-white px-6 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-100"
            >
              {editingPrescriptionId ? "Cancel Edit" : "Cancel"}
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={(e) => handleSubmit(e, "Draft")}
              className="rounded-lg border border-blue-200 bg-blue-50 px-6 py-3 text-sm font-semibold text-blue-700 hover:bg-blue-100 disabled:opacity-50"
            >
              Save Draft
            </button>

            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-blue-600 px-7 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving
                ? "Saving..."
                : editingPrescriptionId
                  ? "Update and Issue"
                  : "Issue Prescription"}
            </button>

          </div>
          {formError && (
            <p
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
            >
              {formError}
            </p>
          )}

        </form>

      </div>
    </div>
    </ProtectedRoute>
  );
}
