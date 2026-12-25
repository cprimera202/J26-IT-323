"use client";

import { useEffect,loadError, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import {
  createPatientFundusRequest,
  getImagingTechnicians,
  getMyPatients,
  getPatientFundusRequests,
} from "@/services/doctorApi";
import FundusAttachmentList from "@/components/investigations/FundusAttachmentList";

/* ---------- constants ---------- */

const EYES = [
  { value: "Right Eye (OD)", label: "Right", short: "OD" },
  { value: "Both", label: "Both", short: "OU" },
  { value: "Left Eye (OS)", label: "Left", short: "OS" },
];

const PHOTO_TYPES = [
  {
    value: "Color Fundus Photography",
    title: "Color Fundus",
    desc: "Standard full-color retinal image",
  },
  {
    value: "Red-Free Photography",
    title: "Red-Free",
    desc: "Highlights vessels & nerve fibre layer",
  },
  {
    value: "Widefield Fundus Photography",
    title: "Widefield",
    desc: "Captures the peripheral retina",
  },
];

const INDICATIONS = [
  "DR Screening",
  "DR Severity Grading",
  "Diabetic Retinopathy Follow-up",
  "Suspected Retinal Abnormality",
  "Other",
];

const DILATION = ["As Required", "Dilated", "Non-dilated"];

const PRIORITIES = [
  {
    value: "Routine",
    hint: "Within normal schedule",
    active: "border-emerald-500 bg-emerald-50 text-emerald-700 ring-emerald-500/20",
    dot: "bg-emerald-500",
  },
  {
    value: "Urgent",
    hint: "Needs prompt attention",
    active: "border-amber-500 bg-amber-50 text-amber-700 ring-amber-500/20",
    dot: "bg-amber-500",
  },
  {
    value: "Emergency",
    hint: "Immediate attention",
    active: "border-red-500 bg-red-50 text-red-700 ring-red-500/20",
    dot: "bg-red-500",
  },
];

const DATE_CONDITIONS = [
  { value: "before", label: "Before", hint: "Complete by this date" },
  { value: "on", label: "On", hint: "Exactly on this date" },
];

const MAX_NOTES = 500;

const toLocalISO = (d) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

const addDays = (n) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return toLocalISO(d);
};

const initialForm = {
  eye: "Both",
  photographyType: "Color Fundus Photography",
  indication: "DR Screening",
  dilation: "As Required",
  priority: "Routine",
  dateCondition: "before",
  preferredExaminationDate: "",
  labTechnician: "",
  notes: "",
};

/* ---------- small UI pieces ---------- */

function Section({ step, title, subtitle, children }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-5 flex items-start gap-3">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-600 text-xs font-semibold text-white">
          {step}
        </span>
        <div>
          <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
          {subtitle && (
            <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>
          )}
        </div>
      </div>
      {children}
    </section>
  );
}

function Label({ children, required, htmlFor }) {
  return (
    <label
      htmlFor={htmlFor}
      className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-slate-500"
    >
      {loadError && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 lg:col-span-2"
        >
          {loadError}
        </div>
      )}
      {children}
      {required && <span className="ml-0.5 text-red-500">*</span>}
    </label>
  );
}

const inputCls =
  "w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-sm transition placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/10";

function SelectField({ id, name, value, onChange, options }) {
  return (
    <div className="relative">
      <select
        id={id}
        name={name}
        value={value}
        onChange={onChange}
        className={`${inputCls} appearance-none pr-10`}
      >
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
      <svg
        className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
        viewBox="0 0 20 20"
        fill="currentColor"
      >
        <path
          fillRule="evenodd"
          d="M5.23 7.21a.75.75 0 011.06.02L10 11.17l3.71-3.94a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
          clipRule="evenodd"
        />
      </svg>
    </div>
  );
}

function SummaryRow({ label, value, children }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2.5">
      <dt className="shrink-0 text-xs text-slate-500">{label}</dt>
      <dd className="text-right text-sm font-medium text-slate-900">
        {children || value || <span className="text-slate-400">—</span>}
      </dd>
    </div>
  );
}

/* ---------- main component ---------- */

export default function FundusRequestForm() {
  const { patientId } = useParams();
  const [form, setForm] = useState(initialForm);
  const [touched, setTouched] = useState(false);
  const [status, setStatus] = useState("idle"); // idle | submitting | success | error
  const [patient, setPatient] = useState(null);
  const [technicians, setTechnicians] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [submitError, setSubmitError] = useState("");

  useEffect(() => {
    let active = true;

    const loadPageData = async () => {
      try {
        setLoadError("");
        const [patientsResult, techniciansResult, requestsResult] =
          await Promise.all([
            getMyPatients(),
            getImagingTechnicians(),
            getPatientFundusRequests(patientId),
          ]);

        if (!active) return;

        const selectedPatient = (patientsResult.patients || []).find(
          (item) => String(item._id) === String(patientId)
        );
        if (!selectedPatient) {
          setLoadError("Patient not found or not assigned to your care.");
          return;
        }

        setPatient(selectedPatient);
        setTechnicians(techniciansResult.technicians || []);
        setRequests(requestsResult.requests || []);
      } catch (error) {
        if (active) {
          setLoadError(
            error.response?.data?.message ||
              "Unable to load Fundus requests and imaging technicians."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    if (patientId) loadPageData();
    return () => {
      active = false;
    };
  }, [patientId]);

  const today = useMemo(() => toLocalISO(new Date()), []);
  const priority = PRIORITIES.find((p) => p.value === form.priority);

  const patientName = patient?.fullName || patient?.name || "Patient";
  const initials = patientName
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const set = (name, value) => setForm((f) => ({ ...f, [name]: value }));
  const handleChange = (e) => set(e.target.name, e.target.value);

  const dateError = touched && !form.preferredExaminationDate;
  const noPatient = !patient?._id;

  const selectedTechnician = technicians.find(
    (t) => String(t._id) === String(form.labTechnician)
  );

  const formattedDate = form.preferredExaminationDate
    ? new Date(
        form.preferredExaminationDate + "T00:00:00"
      ).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "";

  const conditionLabel = form.dateCondition === "before" ? "Before" : "On";

  const handleReset = () => {
    setForm(initialForm);
    setTouched(false);
    setStatus("idle");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setTouched(true);
    if (!form.preferredExaminationDate || noPatient) return;

    try {
      setStatus("submitting");
      setSubmitError("");
      const result = await createPatientFundusRequest(patient._id, form);
      setRequests((current) => [result.request, ...current]);
      setStatus("success");
    } catch (error) {
      setSubmitError(
        error.response?.data?.message ||
          "Unable to submit the Fundus photography request."
      );
      setStatus("error");
    }
  };

  return (
    <div className="mx-auto max-w-6xl">
      {/* Header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        

       
      </div>

   

      <form
        onSubmit={handleSubmit}
        noValidate
        className="grid gap-6 lg:grid-cols-[1fr_320px]"
      >
        {/* LEFT: form sections */}
        <div className="space-y-5">
          {/* 1. Imaging details */}
          <Section
            step="1"
            title="Imaging details"
            subtitle="Which eye(s) and what type of photograph."
          >
            <div className="space-y-5">
              <div>
                <Label required>Eye selection</Label>
                <div
                  role="radiogroup"
                  className="grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1"
                >
                  {EYES.map((e) => {
                    const active = form.eye === e.value;
                    return (
                      <button
                        key={e.value}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => set("eye", e.value)}
                        className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
                          active
                            ? "bg-white text-blue-700 shadow-sm"
                            : "text-slate-600 hover:text-slate-900"
                        }`}
                      >
                        {e.label}
                        <span className="ml-1.5 text-xs font-normal text-slate-400">
                          {e.short}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <Label required>Photography type</Label>
                <div role="radiogroup" className="grid gap-3 sm:grid-cols-3">
                  {PHOTO_TYPES.map((t) => {
                    const active = form.photographyType === t.value;
                    return (
                      <button
                        key={t.value}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => set("photographyType", t.value)}
                        className={`relative rounded-xl border p-3.5 text-left transition ${
                          active
                            ? "border-blue-500 bg-blue-50 ring-4 ring-blue-500/10"
                            : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
                        }`}
                      >
                        {active && (
                          <svg
                            className="absolute right-3 top-3 h-4 w-4 text-blue-600"
                            viewBox="0 0 20 20"
                            fill="currentColor"
                          >
                            <path
                              fillRule="evenodd"
                              d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.7-9.3a1 1 0 00-1.4-1.4L9 10.58 7.7 9.3a1 1 0 00-1.4 1.4l2 2a1 1 0 001.4 0l4-4z"
                              clipRule="evenodd"
                            />
                          </svg>
                        )}
                        <p
                          className={`text-sm font-semibold ${
                            active ? "text-blue-700" : "text-slate-900"
                          }`}
                        >
                          {t.title}
                        </p>
                        <p className="mt-1 text-xs leading-snug text-slate-500">
                          {t.desc}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <Label required htmlFor="indication">
                    Clinical indication
                  </Label>
                  <SelectField
                    id="indication"
                    name="indication"
                    value={form.indication}
                    onChange={handleChange}
                    options={INDICATIONS}
                  />
                </div>
                <div>
                  <Label htmlFor="dilation">Pupil dilation</Label>
                  <SelectField
                    id="dilation"
                    name="dilation"
                    value={form.dilation}
                    onChange={handleChange}
                    options={DILATION}
                  />
                </div>
              </div>

              {/* Assign lab technician */}
              <div>
                <Label htmlFor="labTechnician">Assign lab technician</Label>
                <div className="relative">
                  <select
                    id="labTechnician"
                    name="labTechnician"
                    value={form.labTechnician}
                    onChange={handleChange}
                    className={`${inputCls} appearance-none pr-10`}
                  >
                    <option value="">Select lab technician</option>
                    {technicians.map((t) => (
                      <option key={t._id} value={t._id}>
                        {t.fullName}
                      </option>
                    ))}
                  </select>
                  <svg
                    className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M5.23 7.21a.75.75 0 011.06.02L10 11.17l3.71-3.94a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
              </div>
            </div>
          </Section>

          {/* 2. Priority & examination date */}
          <Section
            step="2"
            title="Priority & examination date"
            subtitle="How urgent it is and when it should be done."
          >
            <div className="space-y-5">
              <div>
                <Label required>Investigation priority</Label>
                <div role="radiogroup" className="grid gap-3 sm:grid-cols-3">
                  {PRIORITIES.map((p) => {
                    const active = form.priority === p.value;
                    return (
                      <button
                        key={p.value}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => set("priority", p.value)}
                        className={`rounded-xl border px-3.5 py-3 text-left transition ${
                          active
                            ? `${p.active} ring-4`
                            : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                        }`}
                      >
                        <span className="flex items-center gap-2 text-sm font-semibold">
                          <span className={`h-2 w-2 rounded-full ${p.dot}`} />
                          {p.value}
                        </span>
                        <span className="mt-0.5 block text-xs opacity-70">
                          {p.hint}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <Label required htmlFor="preferredExaminationDate">
                  Examination date requirement
                </Label>

                <div className="grid gap-3 sm:grid-cols-[200px_1fr]">
                  {/* Before / On toggle */}
                  <div
                    role="radiogroup"
                    className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1"
                  >
                    {DATE_CONDITIONS.map((c) => {
                      const active = form.dateCondition === c.value;
                      return (
                        <button
                          key={c.value}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          title={c.hint}
                          onClick={() => set("dateCondition", c.value)}
                          className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
                            active
                              ? "bg-white text-blue-700 shadow-sm"
                              : "text-slate-600 hover:text-slate-900"
                          }`}
                        >
                          {c.label}
                        </button>
                      );
                    })}
                  </div>

                  <input
                    id="preferredExaminationDate"
                    type="date"
                    name="preferredExaminationDate"
                    min={today}
                    value={form.preferredExaminationDate}
                    onChange={handleChange}
                    aria-invalid={dateError}
                    className={`${inputCls} ${
                      dateError
                        ? "border-red-400 focus:border-red-500 focus:ring-red-500/10"
                        : ""
                    }`}
                  />
                </div>

                {/* Quick picks */}
               

                {dateError && (
                  <p className="mt-2 text-xs text-red-600">
                    Please choose an examination date.
                  </p>
                )}

                {/* Requirement preview */}
                {form.preferredExaminationDate ? (
                  <div className="mt-4 flex items-center gap-3 rounded-xl border border-blue-100 bg-blue-50 px-4 py-3">
                    <svg
                      className="h-5 w-5 shrink-0 text-blue-600"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <rect x="3" y="5" width="18" height="16" rx="2" />
                      <path d="M16 3v4M8 3v4M3 10h18" />
                    </svg>
                    <div>
                      <p className="text-xs font-medium text-blue-600">
                        Doctor&apos;s examination requirement
                      </p>
                      <p className="text-sm font-semibold text-blue-900">
                        {conditionLabel} {formattedDate}
                      </p>
                    </div>
                  </div>
                ) : (
                  <p className="mt-3 text-xs text-slate-500">
                    Choose whether the examination should be completed
                    before or on the specified date.
                  </p>
                )}
              </div>
            </div>
          </Section>

          {/* 3. Notes */}
          <Section
            step="3"
            title="Clinical notes"
            subtitle="Relevant findings or additional instructions (optional)."
          >
            <textarea
              name="notes"
              rows={4}
              maxLength={MAX_NOTES}
              value={form.notes}
              onChange={handleChange}
              placeholder="Enter relevant clinical findings or additional instructions…"
              className={`${inputCls} resize-none`}
            />
            <p className="mt-1.5 text-right text-xs text-slate-400">
              {form.notes.length}/{MAX_NOTES}
            </p>
          </Section>
        </div>

        {/* RIGHT: summary */}
        <aside className="lg:sticky lg:top-6 lg:self-start">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 bg-slate-50 px-5 py-3.5">
              <h3 className="text-sm font-semibold text-slate-900">
                Request summary
              </h3>
            </div>

            <dl className="divide-y divide-slate-100 px-5">
              <SummaryRow label="Investigation" value="Fundus Photography" />
              <SummaryRow label="Patient" value={patientName} />
              <SummaryRow label="Eye" value={form.eye} />
              <SummaryRow label="Type" value={form.photographyType} />
              <SummaryRow label="Indication" value={form.indication} />
              <SummaryRow label="Dilation" value={form.dilation} />
              <SummaryRow label="Lab technician" value={selectedTechnician?.name} />
              <SummaryRow label="Priority">
                <span className="inline-flex items-center gap-1.5">
                  <span className={`h-2 w-2 rounded-full ${priority.dot}`} />
                  {form.priority}
                </span>
              </SummaryRow>
              <SummaryRow
                label="Date"
                value={
                  formattedDate && `${conditionLabel} ${formattedDate}`
                }
              />
            </dl>

            <div className="space-y-3 border-t border-slate-100 p-5">
              {status === "success" && (
                <div className="flex items-start gap-2 rounded-xl bg-emerald-50 px-3.5 py-3 text-sm text-emerald-800">
                  <svg
                    className="mt-0.5 h-4 w-4 shrink-0"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.7-9.3a1 1 0 00-1.4-1.4L9 10.58 7.7 9.3a1 1 0 00-1.4 1.4l2 2a1 1 0 001.4 0l4-4z"
                      clipRule="evenodd"
                    />
                  </svg>
                  Fundus photography request submitted successfully.
                </div>
              )}
              {status === "error" && (
                <div className="rounded-xl bg-red-50 px-3.5 py-3 text-sm text-red-700">
                  {submitError}
                </div>
              )}
              {loading && (
                <p role="status" className="text-center text-xs text-slate-500">
                  Loading patient, requests, and imaging technicians...
                </p>
              )}
              {!loading && technicians.length === 0 && (
                <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
                  No active technicians are assigned to the Retinal Imaging Unit.
                </p>
              )}

              <button
                type="submit"
                disabled={status === "submitting" || noPatient || loading || Boolean(loadError)}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-500/30 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {status === "submitting" ? (
                  <>
                    <svg
                      className="h-4 w-4 animate-spin"
                      viewBox="0 0 24 24"
                      fill="none"
                    >
                      <circle
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="3"
                        className="opacity-25"
                      />
                      <path
                        d="M22 12a10 10 0 00-10-10"
                        stroke="currentColor"
                        strokeWidth="3"
                        strokeLinecap="round"
                      />
                    </svg>
                    Submitting…
                  </>
                ) : (
                  "Submit request"
                )}
              </button>

              <button
                type="button"
                onClick={handleReset}
                className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
              >
                Reset form
              </button>
            </div>
          </div>
        </aside>
      </form>

      <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Fundus Requests Created
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Requests you created for {patientName}.
            </p>
          </div>
          {!loading && (
            <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-semibold text-blue-700">
              {requests.length} {requests.length === 1 ? "request" : "requests"}
            </span>
          )}
        </div>

        {loading ? (
          <p role="status" className="py-6 text-center text-sm text-slate-500">
            Loading Fundus requests...
          </p>
        ) : requests.length === 0 ? (
          <p className="rounded-xl bg-slate-50 p-6 text-center text-sm text-slate-500">
            No Fundus requests have been created for this patient.
          </p>
        ) : (
          <div className="space-y-3">
            {requests.map((request) => (
              <article
                key={request._id}
                className="rounded-xl border border-slate-200 p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="mb-1 font-mono text-xs font-semibold tracking-wide text-blue-700">
                      Test ID: {request.testId || "Not assigned"}
                    </p>
                    <h3 className="font-semibold text-slate-900">
                      Fundus Photography · {request.eye}
                    </h3>
                    <p className="mt-1 text-sm text-slate-600">
                      {request.photographyType} · {request.indication}
                    </p>
                  </div>
                  <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold capitalize text-amber-800">
                    {request.status}
                  </span>
                </div>
                <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="inline text-slate-500">Priority: </dt>
                    <dd className="inline font-medium text-slate-800">{request.priority}</dd>
                  </div>
                  <div>
                    <dt className="inline text-slate-500">Examination date: </dt>
                    <dd className="inline font-medium text-slate-800">
                      {request.dateCondition === "before" ? "Before " : "On "}
                      {new Date(request.preferredExaminationDate).toLocaleDateString()}
                    </dd>
                  </div>
                  <div>
                    <dt className="inline text-slate-500">Lab technician: </dt>
                    <dd className="inline font-medium text-slate-800">
                      {request.technicianId?.fullName || "Not assigned"}
                    </dd>
                  </div>
                  <div>
                    <dt className="inline text-slate-500">Created: </dt>
                    <dd className="inline font-medium text-slate-800">
                      {new Date(request.createdAt).toLocaleString()}
                    </dd>
                  </div>
                </dl>
                {request.notes && (
                  <p className="mt-3 whitespace-pre-wrap text-sm text-slate-600">
                    <span className="font-medium text-slate-700">Notes: </span>
                    {request.notes}
                  </p>
                )}
                <FundusAttachmentList
                  attachments={request.attachments || []}
                  emptyMessage="No documents or images uploaded for this test yet."
                />
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}