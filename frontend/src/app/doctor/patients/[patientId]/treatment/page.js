"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import ProtectedRoute from "@/components/ProtectedRoute";
import {
  createPatientTreatmentPlan,
  deletePatientTreatmentPlan,
  getPatientTreatmentPlans,
  updatePatientTreatmentPlan,
} from "@/services/doctorApi";

const monitoringOptions = [
  "Fundus Examination",
  "OCT Examination",
  "OCTA Examination",
  "Visual Acuity Test",
  "Intraocular Pressure",
  "Blood Glucose Monitoring",
];

const emptyFormData = {
  title: "",
  startDate: "",
  affectedEye: "Both Eyes",
  treatmentType: "Anti-VEGF Injection",
  treatmentDescription: "",
  monitoringMethods: [],
  nextMonitoringDate: "",
  monitoringInstructions: "",
  doctorEvaluation: "",
  treatmentGoals: "",
  status: "Active",
};

const toDateInputValue = (date) =>
  date ? new Date(date).toISOString().slice(0, 10) : "";

export default function TreatmentPlanPage() {
  const params = useParams();
  const router = useRouter();
  const patientId = params.patientId;

  const [formData, setFormData] = useState(emptyFormData);
  const [showForm, setShowForm] = useState(false);
  const [plans, setPlans] = useState([]);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [loadingPlans, setLoadingPlans] = useState(true);
  const [deletingPlanId, setDeletingPlanId] = useState("");
  const [editingPlanId, setEditingPlanId] = useState("");
  const [pageError, setPageError] = useState("");
  const [formError, setFormError] = useState("");
  const [feedback, setFeedback] = useState("");

  const loadPlans = useCallback(async () => {
    try {
      const result = await getPatientTreatmentPlans(patientId);
      setPlans(result.plans || []);
      setPageError("");
    } catch (error) {
      setPageError(
        error.response?.data?.message || "Unable to load treatment plans."
      );
    } finally {
      setLoadingPlans(false);
    }
  }, [patientId]);

  useEffect(() => {
    let active = true;

    const loadInitialPlans = async () => {
      try {
        const result = await getPatientTreatmentPlans(patientId);
        if (active) {
          setPlans(result.plans || []);
          setPageError("");
        }
      } catch (error) {
        if (active) {
          setPageError(
            error.response?.data?.message || "Unable to load treatment plans."
          );
        }
      } finally {
        if (active) setLoadingPlans(false);
      }
    };

    loadInitialPlans();

    return () => {
      active = false;
    };
  }, [patientId]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleMonitoringChange = (option) => {
    setFormData((prev) => ({
      ...prev,
      monitoringMethods: prev.monitoringMethods.includes(option)
        ? prev.monitoringMethods.filter((item) => item !== option)
        : [...prev.monitoringMethods, option],
    }));
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = "Treatment plan title is required";
    }

    if (!formData.startDate) {
      newErrors.startDate = "Start date is required";
    }

    if (!formData.treatmentDescription.trim()) {
      newErrors.treatmentDescription =
        "Treatment description is required";
    }

    if (!formData.doctorEvaluation.trim()) {
      newErrors.doctorEvaluation =
        "Doctor evaluation is required";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setSaving(true);
    setFormError("");
    setFeedback("");

    try {
      const payload = {
        ...formData,
        nextMonitoringDate: formData.nextMonitoringDate || null,
      };

      if (editingPlanId) {
        await updatePatientTreatmentPlan(patientId, editingPlanId, payload);
        setFeedback("Treatment plan updated successfully.");
      } else {
        await createPatientTreatmentPlan(patientId, payload);
        setFeedback("Treatment plan created successfully.");
      }

      setFormData(emptyFormData);
      setEditingPlanId("");
      setErrors({});
      setShowForm(false);
      await loadPlans();
    } catch (error) {
      setFormError(
        error.response?.data?.message || "Unable to save the treatment plan."
      );
    } finally {
      setSaving(false);
    }
  };

  const openCreateForm = () => {
    setEditingPlanId("");
    setFormData(emptyFormData);
    setErrors({});
    setFormError("");
    setFeedback("");
    setShowForm(true);
  };

  const handleEdit = (plan) => {
    setEditingPlanId(plan._id);
    setFormData({
      ...emptyFormData,
      ...plan,
      startDate: toDateInputValue(plan.startDate),
      nextMonitoringDate: toDateInputValue(plan.nextMonitoringDate),
      monitoringMethods: plan.monitoringMethods || [],
    });
    setErrors({});
    setFormError("");
    setFeedback("");
    setShowForm(true);
  };

  const handleDelete = async (planId) => {
    if (!window.confirm("Delete this treatment plan? This cannot be undone.")) {
      return;
    }

    setDeletingPlanId(planId);
    setPageError("");
    setFeedback("");

    try {
      await deletePatientTreatmentPlan(patientId, planId);
      if (editingPlanId === planId) {
        setEditingPlanId("");
        setFormData(emptyFormData);
      }
      setFeedback("Treatment plan deleted successfully.");
      await loadPlans();
    } catch (error) {
      setPageError(
        error.response?.data?.message || "Unable to delete the treatment plan."
      );
    } finally {
      setDeletingPlanId("");
    }
  };

  const closeForm = () => {
    if (saving) return;
    setShowForm(false);
    setEditingPlanId("");
    setFormData(emptyFormData);
    setErrors({});
    setFormError("");
  };

  const inputClass =
    "w-full rounded-lg border border-[#D5E2F0] bg-white px-4 py-3 text-sm text-[#10243E] outline-none transition placeholder:text-[#4A607A]/60 focus:border-[#0F52BA] focus:ring-2 focus:ring-[#2B7DE9]/30";

  const labelClass =
    "mb-2 block text-sm font-semibold text-[#10243E]";

  const sectionClass =
    "rounded-xl border border-[#D5E2F0] bg-white p-5 sm:p-6";

  const stepBadgeClass =
    "flex h-10 w-10 items-center justify-center rounded-lg bg-[#EBF3FC] text-[#0F52BA]";

  return (
    <ProtectedRoute allowedRoles={["DOCTOR"]}>
    <div className="min-h-screen bg-[#F6F9FC] p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-5xl">

        {/* Header */}
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm text-[#4A607A]">
              <span>Patients</span>
              <span>/</span>
              <span>Patient Details</span>
              <span>/</span>
              <span className="font-medium text-[#0F52BA]">Treatment Plan</span>
            </div>

            <h1 className="text-2xl font-bold text-[#0B2E59] sm:text-3xl">
              Treatment Plans
            </h1>

            <p className="mt-1 text-sm text-[#4A607A]">
              Create and manage clinical treatment plans for this patient.
            </p>
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => router.back()}
              className="rounded-lg border border-[#D5E2F0] bg-white px-4 py-2.5 text-sm font-medium text-[#10243E] transition hover:bg-[#EBF3FC]"
            >
              Back
            </button>

            <button
              type="button"
              onClick={openCreateForm}
              className="inline-flex items-center gap-2 rounded-lg bg-[#0F52BA] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#2B7DE9]"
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
              New Plan
            </button>
          </div>
        </div>

        {/* Existing plans */}
        <section className={sectionClass}>
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <h2 className="font-bold text-[#0B2E59]">Existing Plans</h2>
              <p className="mt-1 text-xs text-[#4A607A]">
                Review, update, or remove this patient&apos;s treatment plans.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setLoadingPlans(true);
                loadPlans();
              }}
              disabled={loadingPlans}
              className="rounded-lg border border-[#D5E2F0] bg-white px-3 py-2 text-sm font-medium text-[#10243E] transition hover:bg-[#EBF3FC] disabled:opacity-60"
            >
              {loadingPlans ? "Refreshing..." : "Refresh"}
            </button>
          </div>

          {pageError && (
            <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {pageError}
            </div>
          )}
          {feedback && (
            <div className="mb-4 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
              {feedback}
            </div>
          )}
          {loadingPlans ? (
            <p className="py-6 text-center text-sm text-[#4A607A]">
              Loading treatment plans...
            </p>
          ) : plans.length === 0 ? (
            <p className="rounded-lg bg-[#EBF3FC] py-6 text-center text-sm text-[#4A607A]">
              No treatment plans have been created for this patient.
            </p>
          ) : (
            <div className="space-y-3">
              {plans.map((plan) => (
                <article
                  key={plan._id}
                  className="flex flex-col justify-between gap-4 rounded-lg border border-[#D5E2F0] p-4 transition hover:bg-[#F6F9FC] sm:flex-row sm:items-start"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-[#10243E]">
                        {plan.title}
                      </h3>
                      <span className="rounded-full bg-[#EBF3FC] px-2.5 py-1 text-xs font-medium text-[#0F52BA]">
                        {plan.status}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-[#4A607A]">
                      {plan.treatmentType} · {plan.affectedEye}
                    </p>
                    <p className="mt-1 text-xs text-[#4A607A]">
                      Started {toDateInputValue(plan.startDate)}
                      {plan.nextMonitoringDate &&
                        ` · Next monitoring ${toDateInputValue(plan.nextMonitoringDate)}`}
                    </p>
                    <p className="mt-2 whitespace-pre-wrap text-sm text-[#10243E]">
                      {plan.treatmentDescription}
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <button
                      type="button"
                      onClick={() => handleEdit(plan)}
                      className="rounded-lg border border-[#0F52BA]/30 px-3 py-2 text-sm font-medium text-[#0F52BA] transition hover:bg-[#EBF3FC]"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(plan._id)}
                      disabled={deletingPlanId === plan._id}
                      className="rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-700 transition hover:bg-red-50 disabled:opacity-60"
                    >
                      {deletingPlanId === plan._id ? "Deleting..." : "Delete"}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Create / edit form (pop-up) */}
      {showForm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B2E59]/60 p-4"
          onClick={closeForm}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="treatment-plan-title"
            className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[#D5E2F0] bg-[#F6F9FC] shadow-[0_8px_30px_rgba(11,46,89,0.25)]"
            onClick={(e) => e.stopPropagation()}
          >

            {/* Modal header */}
            <div className="flex items-start justify-between bg-[#0B2E59] px-6 py-5">
              <div>
                <h2 id="treatment-plan-title" className="text-lg font-bold text-white">
                  {editingPlanId ? "Edit Treatment Plan" : "New Treatment Plan"}
                </h2>
                <p className="mt-1 text-sm text-[#EBF3FC]/80">
                  {editingPlanId
                    ? "Update the selected treatment plan."
                    : "Create a clinical treatment plan for this patient."}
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
            <div className="overflow-y-auto p-5 sm:p-6">
              <form id="treatment-plan-form" onSubmit={handleSubmit} className="space-y-6">

                {formError && (
                  <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                    {formError}
                  </div>
                )}

                {/* Treatment Information */}
                <section className={sectionClass}>
                  <div className="mb-5 flex items-center gap-3">
                    <div className={stepBadgeClass}>
                      <span className="text-lg font-semibold">01</span>
                    </div>

                    <div>
                      <h2 className="font-bold text-[#0B2E59]">
                        Treatment Information
                      </h2>
                      <p className="text-xs text-[#4A607A]">
                        {editingPlanId
                          ? "Update the selected treatment plan"
                          : "Basic treatment plan details"}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-5">
                    <div>
                      <label className={labelClass}>
                        Treatment Plan Title *
                      </label>

                      <input
                        name="title"
                        value={formData.title}
                        onChange={handleChange}
                        placeholder="e.g. Diabetic Retinopathy Treatment Plan"
                        className={inputClass}
                      />

                      {errors.title && (
                        <p className="mt-1 text-xs text-red-500">
                          {errors.title}
                        </p>
                      )}
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                      <div>
                        <label className={labelClass}>
                          Treatment Start Date *
                        </label>

                        <input
                          type="date"
                          name="startDate"
                          value={formData.startDate}
                          onChange={handleChange}
                          className={inputClass}
                        />

                        {errors.startDate && (
                          <p className="mt-1 text-xs text-red-500">
                            {errors.startDate}
                          </p>
                        )}
                      </div>

                      <div>
                        <label className={labelClass}>
                          Affected Eye *
                        </label>

                        <select
                          name="affectedEye"
                          value={formData.affectedEye}
                          onChange={handleChange}
                          className={inputClass}
                        >
                          <option value="Right Eye">Right Eye (OD)</option>
                          <option value="Left Eye">Left Eye (OS)</option>
                          <option value="Both Eyes">Both Eyes (OU)</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </section>

                {/* Treatment Selection */}
                <section className={sectionClass}>
                  <div className="mb-5 flex items-center gap-3">
                    <div className={stepBadgeClass}>
                      <span className="text-lg font-semibold">02</span>
                    </div>

                    <div>
                      <h2 className="font-bold text-[#0B2E59]">
                        Treatment Selection
                      </h2>
                      <p className="text-xs text-[#4A607A]">
                        Select the planned clinical treatment
                      </p>
                    </div>
                  </div>

                  <div className="space-y-5">
                    <div>
                      <label className={labelClass}>
                        Treatment Type *
                      </label>

                      <select
                        name="treatmentType"
                        value={formData.treatmentType}
                        onChange={handleChange}
                        className={inputClass}
                      >
                        <option value="Anti-VEGF Injection">
                          Anti-VEGF Injection
                        </option>
                        <option value="Laser Treatment">
                          Laser Treatment
                        </option>
                        <option value="Surgical Treatment">
                          Surgical Treatment
                        </option>
                        <option value="Observation / Monitoring">
                          Observation / Monitoring
                        </option>
                        <option value="Combination Treatment">
                          Combination Treatment
                        </option>
                      </select>
                    </div>

                    <div>
                      <label className={labelClass}>
                        Treatment Description *
                      </label>

                      <textarea
                        name="treatmentDescription"
                        value={formData.treatmentDescription}
                        onChange={handleChange}
                        rows={4}
                        placeholder="Describe the planned treatment approach..."
                        className={inputClass}
                      />

                      {errors.treatmentDescription && (
                        <p className="mt-1 text-xs text-red-500">
                          {errors.treatmentDescription}
                        </p>
                      )}
                    </div>
                  </div>
                </section>

                {/* Monitoring */}
                <section className={sectionClass}>
                  <div className="mb-5 flex items-center gap-3">
                    <div className={stepBadgeClass}>
                      <span className="text-lg font-semibold">03</span>
                    </div>

                    <div>
                      <h2 className="font-bold text-[#0B2E59]">
                        Monitoring Plan
                      </h2>
                      <p className="text-xs text-[#4A607A]">
                        Select examinations and monitoring methods
                      </p>
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    {monitoringOptions.map((option) => (
                      <label
                        key={option}
                        className={`flex cursor-pointer items-center gap-3 rounded-lg border p-4 transition ${
                          formData.monitoringMethods.includes(option)
                            ? "border-[#0F52BA] bg-[#EBF3FC]"
                            : "border-[#D5E2F0] hover:bg-[#F6F9FC]"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={formData.monitoringMethods.includes(option)}
                          onChange={() => handleMonitoringChange(option)}
                          className="h-4 w-4 accent-[#0F52BA]"
                        />

                        <span className="text-sm font-medium text-[#10243E]">
                          {option}
                        </span>
                      </label>
                    ))}
                  </div>

                  <div className="mt-5">
                    <label className={labelClass}>
                      Next Monitoring Date
                    </label>
                    <input
                      type="date"
                      name="nextMonitoringDate"
                      value={formData.nextMonitoringDate}
                      onChange={handleChange}
                      className={inputClass}
                    />
                  </div>

                  <div className="mt-5">
                    <label className={labelClass}>
                      Monitoring Instructions
                    </label>

                    <textarea
                      name="monitoringInstructions"
                      value={formData.monitoringInstructions}
                      onChange={handleChange}
                      rows={3}
                      placeholder="Enter monitoring instructions..."
                      className={inputClass}
                    />
                  </div>
                </section>

                {/* Doctor Evaluation */}
                <section className={sectionClass}>
                  <div className="mb-5 flex items-center gap-3">
                    <div className={stepBadgeClass}>
                      <span className="text-lg font-semibold">04</span>
                    </div>

                    <div>
                      <h2 className="font-bold text-[#0B2E59]">
                        Doctor&apos;s Evaluation
                      </h2>
                      <p className="text-xs text-[#4A607A]">
                        Clinical assessment and treatment goals
                      </p>
                    </div>
                  </div>

                  <div className="space-y-5">
                    <div>
                      <label className={labelClass}>
                        Clinical Evaluation *
                      </label>

                      <textarea
                        name="doctorEvaluation"
                        value={formData.doctorEvaluation}
                        onChange={handleChange}
                        rows={4}
                        placeholder="Enter clinical observations and doctor's evaluation..."
                        className={inputClass}
                      />

                      {errors.doctorEvaluation && (
                        <p className="mt-1 text-xs text-red-500">
                          {errors.doctorEvaluation}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className={labelClass}>
                        Treatment Goals
                      </label>

                      <textarea
                        name="treatmentGoals"
                        value={formData.treatmentGoals}
                        onChange={handleChange}
                        rows={3}
                        placeholder="Describe the expected treatment outcomes..."
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Plan Status</label>
                      <select
                        name="status"
                        value={formData.status}
                        onChange={handleChange}
                        className={inputClass}
                      >
                        <option value="Active">Active</option>
                        <option value="Completed">Completed</option>
                        <option value="On Hold">On Hold</option>
                      </select>
                    </div>
                  </div>
                </section>

              </form>
            </div>

            {/* Modal footer */}
            <div className="flex flex-col-reverse justify-end gap-3 border-t border-[#D5E2F0] bg-white px-6 py-4 sm:flex-row">
              <button
                type="button"
                onClick={closeForm}
                disabled={saving}
                className="rounded-lg border border-[#D5E2F0] bg-white px-6 py-3 text-sm font-semibold text-[#10243E] transition hover:bg-[#EBF3FC] disabled:opacity-50"
              >
                {editingPlanId ? "Cancel Edit" : "Cancel"}
              </button>

              <button
                type="submit"
                form="treatment-plan-form"
                disabled={saving}
                className="rounded-lg bg-[#0F52BA] px-7 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#2B7DE9] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving
                  ? "Saving..."
                  : editingPlanId
                    ? "Update Treatment Plan"
                    : "Create Treatment Plan"}
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
    </ProtectedRoute>
  );
}