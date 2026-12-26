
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
      await loadPlans();
    } catch (error) {
      setFormError(
        error.response?.data?.message || "Unable to save the treatment plan."
      );
    } finally {
      setSaving(false);
    }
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
    window.scrollTo({ top: 0, behavior: "smooth" });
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

  const cancelEdit = () => {
    setEditingPlanId("");
    setFormData(emptyFormData);
    setErrors({});
    setFormError("");
    setFeedback("");
  };

  const inputClass =
    "w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  const labelClass =
    "mb-2 block text-sm font-semibold text-gray-700";

  const sectionClass =
    "rounded-xl border border-gray-200 bg-white p-5 sm:p-6";

  return (
    <ProtectedRoute allowedRoles={["DOCTOR"]}>
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-5xl">

        {/* Header */}
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm text-gray-500">
              <span>Patients</span>
              <span>/</span>
              <span>Patient Details</span>
              <span>/</span>
              <span className="text-blue-600">Treatment Plan</span>
            </div>

            <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
              Treatment Plans
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              Create and manage clinical treatment plans for this patient.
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

        <section className={`${sectionClass} mb-6`}>
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <h2 className="font-bold text-gray-900">Existing Plans</h2>
              <p className="mt-1 text-xs text-gray-500">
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
              className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-60"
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
            <p className="py-6 text-center text-sm text-gray-500">
              Loading treatment plans...
            </p>
          ) : plans.length === 0 ? (
            <p className="py-6 text-center text-sm text-gray-500">
              No treatment plans have been created for this patient.
            </p>
          ) : (
            <div className="space-y-3">
              {plans.map((plan) => (
                <article
                  key={plan._id}
                  className="flex flex-col justify-between gap-4 rounded-lg border border-gray-200 p-4 sm:flex-row sm:items-start"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-gray-900">
                        {plan.title}
                      </h3>
                      <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700">
                        {plan.status}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-gray-600">
                      {plan.treatmentType} · {plan.affectedEye}
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      Started {toDateInputValue(plan.startDate)}
                      {plan.nextMonitoringDate &&
                        ` · Next monitoring ${toDateInputValue(plan.nextMonitoringDate)}`}
                    </p>
                    <p className="mt-2 whitespace-pre-wrap text-sm text-gray-700">
                      {plan.treatmentDescription}
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <button
                      type="button"
                      onClick={() => handleEdit(plan)}
                      className="rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(plan._id)}
                      disabled={deletingPlanId === plan._id}
                      className="rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-60"
                    >
                      {deletingPlanId === plan._id ? "Deleting..." : "Delete"}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <form onSubmit={handleSubmit} className="space-y-6">

          {/* Treatment Information */}
          <section className={sectionClass}>
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-50 text-purple-600">
                <span className="text-lg">01</span>
              </div>

              <div>
                <h2 className="font-bold text-gray-900">
                  Treatment Information
                </h2>
                <p className="text-xs text-gray-500">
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
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-50 text-green-600">
                <span className="text-lg">02</span>
              </div>

              <div>
                <h2 className="font-bold text-gray-900">
                  Treatment Selection
                </h2>
                <p className="text-xs text-gray-500">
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
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-50 text-orange-600">
                <span className="text-lg">03</span>
              </div>

              <div>
                <h2 className="font-bold text-gray-900">
                  Monitoring Plan
                </h2>
                <p className="text-xs text-gray-500">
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
                      ? "border-blue-400 bg-blue-50"
                      : "border-gray-200 hover:bg-gray-50"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={formData.monitoringMethods.includes(option)}
                    onChange={() => handleMonitoringChange(option)}
                    className="h-4 w-4 accent-blue-600"
                  />

                  <span className="text-sm font-medium text-gray-700">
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
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                <span className="text-lg">04</span>
              </div>

              <div>
                <h2 className="font-bold text-gray-900">
                  Doctor&apos;s Evaluation
                </h2>
                <p className="text-xs text-gray-500">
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

          {/* Submit */}
          {formError && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {formError}
            </div>
          )}
          <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
            {editingPlanId ? (
              <button
                type="button"
                onClick={cancelEdit}
                className="rounded-lg border border-gray-200 bg-white px-6 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-100"
              >
                Cancel Edit
              </button>
            ) : (
              <button
                type="button"
                onClick={() => router.back()}
                className="rounded-lg border border-gray-200 bg-white px-6 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-100"
              >
                Cancel
              </button>
            )}

            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-blue-600 px-7 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving
                ? "Saving..."
                : editingPlanId
                  ? "Update Treatment Plan"
                  : "Create Treatment Plan"}
            </button>
          </div>

        </form>
      </div>
    </div>
    </ProtectedRoute>
  );
}
