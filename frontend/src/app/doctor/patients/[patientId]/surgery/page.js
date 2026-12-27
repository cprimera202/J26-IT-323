
"use client";

import { useState } from "react";
import { useParams } from "next/navigation";

const procedures = [
  "Pars Plana Vitrectomy",
  "Retinal Detachment Repair",
  "Panretinal Photocoagulation (PRP)",
  "Focal/Grid Laser",
  "Intravitreal Injection",
];

export default function SurgeryPage() {
  const { patientId } = useParams();

  const [form, setForm] = useState({
    procedureType: "",
    affectedEye: "Right Eye (OD)",
    priority: "Routine",
    clinicalReason: "",
    assignedSurgeon: "",
    requestedDate: "",
    operatingTheatre: "",
    notes: "",
  });

  const [activeTab, setActiveTab] = useState("request");

  const update = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log({ patientId, ...form });
    alert("Surgery request created successfully!");
  };

  const statusStyle = {
    Requested: "bg-blue-50 text-blue-700",
    Scheduled: "bg-purple-50 text-purple-700",
    Completed: "bg-emerald-50 text-emerald-700",
    "Under Review": "bg-amber-50 text-amber-700",
  };

  const surgeryHistory = [
    {
      name: "Pars Plana Vitrectomy",
      eye: "Right Eye",
      date: "05 Jan 2027",
      surgeon: "Dr. Silva",
      status: "Scheduled",
    },
    {
      name: "PRP Laser",
      eye: "Left Eye",
      date: "12 Dec 2026",
      surgeon: "Dr. Perera",
      status: "Completed",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-7">

      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-7">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Surgery Management
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage surgical procedures and patient operation requests.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab("history")}
            className="border border-slate-200 bg-white px-4 py-2.5 rounded-lg text-sm font-medium text-slate-600"
          >
            Surgery History
          </button>

          <button
            onClick={() => setActiveTab("request")}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg text-sm font-semibold"
          >
            + New Surgery Request
          </button>
        </div>
      </div>

      {/* PATIENT DETAILS */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 mb-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">

          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xl font-bold">
              JP
            </div>

            <div>
              <h2 className="font-bold text-lg text-slate-800">
                John Perera
              </h2>
              <p className="text-sm text-slate-500">
                Patient ID: {patientId}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-5 text-sm">
            <div>
              <p className="text-slate-400">Age</p>
              <p className="font-semibold text-slate-700">45 Years</p>
            </div>

            <div>
              <p className="text-slate-400">Diagnosis</p>
              <p className="font-semibold text-slate-700">
                Proliferative DR
              </p>
            </div>

            <div>
              <p className="text-slate-400">Doctor</p>
              <p className="font-semibold text-slate-700">
                Dr. Silva
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* STATISTICS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">

        {[
          { label: "Total Requests", value: "12", color: "blue" },
          { label: "Under Review", value: "03", color: "amber" },
          { label: "Scheduled", value: "05", color: "purple" },
          { label: "Completed", value: "04", color: "emerald" },
        ].map((item) => (
          <div
            key={item.label}
            className="bg-white border border-slate-200 rounded-xl p-4"
          >
            <p className="text-sm text-slate-500">{item.label}</p>
            <h3 className="text-2xl font-bold text-slate-800 mt-2">
              {item.value}
            </h3>
          </div>
        ))}
      </div>

      {/* TABS */}
      <div className="flex gap-6 border-b border-slate-200 mb-6">
        <button
          onClick={() => setActiveTab("request")}
          className={`pb-3 text-sm font-semibold ${
            activeTab === "request"
              ? "text-blue-600 border-b-2 border-blue-600"
              : "text-slate-500"
          }`}
        >
          Surgery Request
        </button>

        <button
          onClick={() => setActiveTab("history")}
          className={`pb-3 text-sm font-semibold ${
            activeTab === "history"
              ? "text-blue-600 border-b-2 border-blue-600"
              : "text-slate-500"
          }`}
        >
          Surgery History
        </button>
      </div>

      {/* REQUEST FORM */}
      {activeTab === "request" && (
        <form onSubmit={handleSubmit} className="grid grid-cols-1 xl:grid-cols-3 gap-6">

          <div className="xl:col-span-2 space-y-6">

            {/* PROCEDURE DETAILS */}
            <section className="bg-white border border-slate-200 rounded-xl p-5">

              <h2 className="font-bold text-slate-800 mb-1">
                01. Surgery Information
              </h2>

              <p className="text-sm text-slate-500 mb-5">
                Select the required surgical procedure.
              </p>

              <div className="space-y-4">

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Surgery / Procedure Type *
                  </label>

                  <select
                    required
                    value={form.procedureType}
                    onChange={(e) => update("procedureType", e.target.value)}
                    className="w-full border border-slate-200 rounded-lg p-3 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select procedure</option>
                    {procedures.map((p) => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Affected Eye *
                  </label>

                  <div className="grid grid-cols-3 gap-3">
                    {["Right Eye (OD)", "Left Eye (OS)", "Both Eyes"].map((eye) => (
                      <button
                        type="button"
                        key={eye}
                        onClick={() => update("affectedEye", eye)}
                        className={`p-3 rounded-lg border text-sm font-medium ${
                          form.affectedEye === eye
                            ? "border-blue-500 bg-blue-50 text-blue-700"
                            : "border-slate-200 text-slate-600"
                        }`}
                      >
                        {eye}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Clinical Reason *
                  </label>

                  <textarea
                    required
                    rows={3}
                    value={form.clinicalReason}
                    onChange={(e) => update("clinicalReason", e.target.value)}
                    placeholder="Explain why this procedure is required..."
                    className="w-full border border-slate-200 rounded-lg p-3 text-sm outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  />
                </div>

              </div>
            </section>

            {/* PRIORITY */}
            <section className="bg-white border border-slate-200 rounded-xl p-5">

              <h2 className="font-bold text-slate-800 mb-4">
                02. Surgery Priority
              </h2>

              <div className="grid grid-cols-3 gap-3">

                {[
                  { name: "Routine", desc: "Standard scheduling" },
                  { name: "Urgent", desc: "Needs prompt review" },
                  { name: "Emergency", desc: "Immediate assessment" },
                ].map((p) => (
                  <button
                    type="button"
                    key={p.name}
                    onClick={() => update("priority", p.name)}
                    className={`border rounded-lg p-3 text-left ${
                      form.priority === p.name
                        ? "border-blue-500 bg-blue-50"
                        : "border-slate-200"
                    }`}
                  >
                    <p className="font-semibold text-sm text-slate-800">
                      {p.name}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      {p.desc}
                    </p>
                  </button>
                ))}

              </div>
            </section>

            {/* SCHEDULING */}
            <section className="bg-white border border-slate-200 rounded-xl p-5">

              <h2 className="font-bold text-slate-800 mb-1">
                03. Surgeon Assignment & Scheduling
              </h2>

              <p className="text-sm text-slate-500 mb-5">
                Select a surgeon and preferred surgery schedule.
              </p>

              <div className="grid md:grid-cols-2 gap-5">

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Assigned Surgeon *
                  </label>

                  <select
                    required
                    value={form.assignedSurgeon}
                    onChange={(e) => update("assignedSurgeon", e.target.value)}
                    className="w-full border border-slate-200 rounded-lg p-3 text-sm"
                  >
                    <option value="">Select surgeon</option>
                    <option value="Dr. Silva">Dr. Silva</option>
                    <option value="Dr. Perera">Dr. Perera</option>
                    <option value="Dr. Fernando">Dr. Fernando</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Requested Surgery Date
                  </label>

                  <input
                    type="date"
                    min={new Date().toISOString().split("T")[0]}
                    value={form.requestedDate}
                    onChange={(e) => update("requestedDate", e.target.value)}
                    className="w-full border border-slate-200 rounded-lg p-3 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Operating Theatre
                  </label>

                  <select
                    value={form.operatingTheatre}
                    onChange={(e) => update("operatingTheatre", e.target.value)}
                    className="w-full border border-slate-200 rounded-lg p-3 text-sm"
                  >
                    <option value="">Select theatre</option>
                    <option value="Theatre 01">Theatre 01</option>
                    <option value="Theatre 02">Theatre 02</option>
                    <option value="Eye Surgery Theatre">Eye Surgery Theatre</option>
                  </select>
                </div>

              </div>

            </section>

            {/* NOTES */}
            <section className="bg-white border border-slate-200 rounded-xl p-5">

              <h2 className="font-bold text-slate-800 mb-4">
                04. Additional Notes
              </h2>

              <textarea
                rows={4}
                value={form.notes}
                onChange={(e) => update("notes", e.target.value)}
                placeholder="Additional instructions or clinical information..."
                className="w-full border border-slate-200 rounded-lg p-3 text-sm resize-none"
              />

            </section>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setForm({
                  procedureType: "",
                  affectedEye: "Right Eye (OD)",
                  priority: "Routine",
                  clinicalReason: "",
                  assignedSurgeon: "",
                  requestedDate: "",
                  operatingTheatre: "",
                  notes: "",
                })}
                className="px-5 py-3 border border-slate-200 rounded-lg text-sm font-semibold text-slate-600"
              >
                Reset
              </button>

              <button
                type="submit"
                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold"
              >
                Submit Surgery Request
              </button>
            </div>

          </div>

          {/* RIGHT SIDEBAR */}
          <div className="space-y-6">

            {/* DIAGNOSIS */}
            <section className="bg-white border border-slate-200 rounded-xl p-5">

              <h2 className="font-bold text-slate-800 mb-4">
                Patient Diagnosis
              </h2>

              <div className="bg-blue-50 rounded-lg p-4">
                <p className="text-xs font-semibold text-blue-600">
                  PRIMARY DIAGNOSIS
                </p>
                <h3 className="font-bold text-blue-900 mt-2">
                  Proliferative Diabetic Retinopathy
                </h3>
              </div>

              <div className="mt-4 space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-500">Right Eye</span>
                  <span className="font-semibold text-slate-700">
                    Severe DR
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-slate-500">Left Eye</span>
                  <span className="font-semibold text-slate-700">
                    Moderate DR
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-slate-500">DME</span>
                  <span className="font-semibold text-slate-700">
                    Present
                  </span>
                </div>
              </div>

            </section>

            {/* CHECKLIST */}
            <section className="bg-white border border-slate-200 rounded-xl p-5">

              <h2 className="font-bold text-slate-800 mb-4">
                Pre-operative Checklist
              </h2>

              <div className="space-y-3 text-sm text-slate-600">
                {[
                  "Blood investigations reviewed",
                  "Medical clearance",
                  "Anesthesia assessment",
                  "Patient consent",
                  "Pre-operative eye examination",
                ].map((item) => (
                  <label key={item} className="flex gap-2 items-start">
                    <input type="checkbox" className="mt-1 accent-blue-600" />
                    <span>{item}</span>
                  </label>
                ))}
              </div>

              <p className="text-xs text-slate-400 mt-4">
                Checklist items must be verified by authorized clinical staff.
              </p>

            </section>

            {/* STATUS */}
            <section className="bg-white border border-slate-200 rounded-xl p-5">

              <h2 className="font-bold text-slate-800 mb-4">
                Request Information
              </h2>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-500">Request Status</span>
                  <span className="text-amber-700 font-semibold">
                    Draft
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-slate-500">Requested By</span>
                  <span className="font-semibold text-slate-700">
                    Dr. Silva
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-slate-500">Patient ID</span>
                  <span className="font-semibold text-slate-700">
                    {patientId}
                  </span>
                </div>
              </div>

            </section>

          </div>

        </form>
      )}

      {/* SURGERY HISTORY */}
      {activeTab === "history" && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">

          <div className="p-5 border-b border-slate-100">
            <h2 className="font-bold text-slate-800">
              Patient Surgery History
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Previous and upcoming surgical procedures.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="p-4">Procedure</th>
                  <th className="p-4">Affected Eye</th>
                  <th className="p-4">Date</th>
                  <th className="p-4">Surgeon</th>
                  <th className="p-4">Status</th>
                </tr>
              </thead>

              <tbody>
                {surgeryHistory.map((surgery, index) => (
                  <tr key={index} className="border-t border-slate-100">
                    <td className="p-4 font-semibold text-slate-700">
                      {surgery.name}
                    </td>
                    <td className="p-4 text-slate-600">
                      {surgery.eye}
                    </td>
                    <td className="p-4 text-slate-600">
                      {surgery.date}
                    </td>
                    <td className="p-4 text-slate-600">
                      {surgery.surgeon}
                    </td>
                    <td className="p-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        statusStyle[surgery.status]
                      }`}>
                        {surgery.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

        </div>
      )}

    </div>
  );
}
