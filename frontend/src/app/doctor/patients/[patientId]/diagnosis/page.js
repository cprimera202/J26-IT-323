
"use client";

import { useState } from "react";
import { useParams } from "next/navigation";

const severityLevels = [
  "No DR",
  "Mild NPDR",
  "Moderate NPDR",
  "Severe NPDR",
  "Proliferative DR",
];

const clinicalFindings = [
  "Microaneurysms",
  "Retinal hemorrhages",
  "Hard exudates",
  "Cotton wool spots",
  "Venous beading",
  "IRMA",
  "Neovascularization",
  "Macular edema",
];

export default function DiagnosisPage() {
  const { patientId } = useParams();

  const [diagnosis, setDiagnosis] = useState({
    rightEye: "Moderate NPDR",
    leftEye: "Mild NPDR",
    affectedEye: "Both Eyes",
    dme: "Absent",
  });

  const [findings, setFindings] = useState([]);
  const [notes, setNotes] = useState("");
  const [recommendation, setRecommendation] = useState("");

  const [status, setStatus] = useState("Draft");

  const updateDiagnosis = (field, value) => {
    setDiagnosis((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const toggleFinding = (finding) => {
    setFindings((prev) =>
      prev.includes(finding)
        ? prev.filter((item) => item !== finding)
        : [...prev, finding]
    );
  };

  const handleSave = () => {
    console.log({
      patientId,
      diagnosis,
      findings,
      notes,
      recommendation,
      status,
    });

    alert("Diagnosis saved successfully!");
  };

  return (
    <div className="min-h-screen bg-slate-50 p-5 md:p-8">

      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-7">

        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Patient Diagnosis
          </h1>

          <p className="text-sm text-slate-500 mt-1">
            Clinical assessment and diabetic retinopathy diagnosis
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-2 rounded-lg bg-amber-50 text-amber-700 text-sm font-medium">
            {status}
          </span>

          <button
            onClick={handleSave}
            className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg text-sm font-semibold"
          >
            Save Diagnosis
          </button>
        </div>
      </div>

      {/* PATIENT INFORMATION */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 mb-6">

        <div className="flex flex-col md:flex-row justify-between gap-4">

          <div className="flex items-center gap-4">

            <div className="w-14 h-14 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 text-xl font-bold">
              JP
            </div>

            <div>
              <h2 className="font-bold text-lg text-slate-800">
                Patient Information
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
              <p className="text-slate-400">Gender</p>
              <p className="font-semibold text-slate-700">Male</p>
            </div>

            <div>
              <p className="text-slate-400">Diagnosis Date</p>
              <p className="font-semibold text-slate-700">
                {new Date().toLocaleDateString()}
              </p>
            </div>

          </div>
        </div>
      </div>

      {/* DIAGNOSIS CONTENT */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

        {/* LEFT SECTION */}
        <div className="xl:col-span-2 space-y-6">

          {/* EYE SELECTION */}
          <section className="bg-white rounded-xl border border-slate-200 p-5">

            <h2 className="font-bold text-slate-800 mb-4">
              01. Affected Eye
            </h2>

            <div className="grid grid-cols-3 gap-3">

              {["Right Eye", "Left Eye", "Both Eyes"].map((eye) => (
                <button
                  key={eye}
                  onClick={() => updateDiagnosis("affectedEye", eye)}
                  className={`p-4 rounded-lg border text-sm font-semibold transition ${
                    diagnosis.affectedEye === eye
                      ? "border-blue-500 bg-blue-50 text-blue-700"
                      : "border-slate-200 text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <div className="text-xl mb-1">◉</div>
                  {eye}
                </button>
              ))}

            </div>
          </section>

          {/* DR CLASSIFICATION */}
          <section className="bg-white rounded-xl border border-slate-200 p-5">

            <h2 className="font-bold text-slate-800 mb-1">
              02. DR Severity Classification
            </h2>

            <p className="text-sm text-slate-500 mb-5">
              Select the clinical severity level for each eye.
            </p>

            <div className="grid md:grid-cols-2 gap-5">

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Right Eye (OD)
                </label>

                <select
                  value={diagnosis.rightEye}
                  onChange={(e) =>
                    updateDiagnosis("rightEye", e.target.value)
                  }
                  className="w-full border border-slate-200 rounded-lg p-3 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {severityLevels.map((level) => (
                    <option key={level}>{level}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Left Eye (OS)
                </label>

                <select
                  value={diagnosis.leftEye}
                  onChange={(e) =>
                    updateDiagnosis("leftEye", e.target.value)
                  }
                  className="w-full border border-slate-200 rounded-lg p-3 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {severityLevels.map((level) => (
                    <option key={level}>{level}</option>
                  ))}
                </select>
              </div>

            </div>

            <div className="mt-5">
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Diabetic Macular Edema (DME)
              </label>

              <select
                value={diagnosis.dme}
                onChange={(e) => updateDiagnosis("dme", e.target.value)}
                className="w-full border border-slate-200 rounded-lg p-3 text-sm"
              >
                <option>Absent</option>
                <option>Present</option>
                <option>Suspected</option>
                <option>Not Assessed</option>
              </select>
            </div>

          </section>

          {/* CLINICAL FINDINGS */}
          <section className="bg-white rounded-xl border border-slate-200 p-5">

            <h2 className="font-bold text-slate-800 mb-1">
              03. Clinical Findings
            </h2>

            <p className="text-sm text-slate-500 mb-5">
              Select the retinal abnormalities observed during examination.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">

              {clinicalFindings.map((finding) => (
                <label
                  key={finding}
                  className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition ${
                    findings.includes(finding)
                      ? "bg-blue-50 border-blue-400"
                      : "border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={findings.includes(finding)}
                    onChange={() => toggleFinding(finding)}
                    className="w-4 h-4 accent-blue-600"
                  />

                  <span className="text-sm text-slate-700">
                    {finding}
                  </span>
                </label>
              ))}

            </div>
          </section>

          {/* DOCTOR NOTES */}
          <section className="bg-white rounded-xl border border-slate-200 p-5">

            <h2 className="font-bold text-slate-800 mb-4">
              04. Clinical Notes
            </h2>

            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Doctor's Observations
            </label>

            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={4}
              placeholder="Enter clinical observations and diagnosis details..."
              className="w-full border border-slate-200 rounded-lg p-3 text-sm outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />

            <label className="block text-sm font-semibold text-slate-700 mt-5 mb-2">
              Recommendations
            </label>

            <textarea
              value={recommendation}
              onChange={(e) => setRecommendation(e.target.value)}
              rows={3}
              placeholder="Enter clinical recommendations..."
              className="w-full border border-slate-200 rounded-lg p-3 text-sm outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />

          </section>

        </div>

        {/* RIGHT SECTION */}
        <div className="space-y-6">

          {/* AI ANALYSIS */}
          <section className="bg-white rounded-xl border border-slate-200 p-5">

            <div className="flex justify-between items-center mb-4">
              <h2 className="font-bold text-slate-800">
                AI Analysis
              </h2>

              <span className="text-xs px-2 py-1 rounded bg-purple-50 text-purple-700">
                AI Powered
              </span>
            </div>

            <div className="bg-purple-50 rounded-lg p-4 mb-4">
              <p className="text-xs text-purple-600 font-semibold">
                AI PREDICTED SEVERITY
              </p>

              <h3 className="text-xl font-bold text-purple-800 mt-2">
                Moderate NPDR
              </h3>

              <p className="text-xs text-purple-600 mt-1">
                Example prediction - not connected to model
              </p>
            </div>

            <div className="space-y-3">

              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-slate-600">Prediction confidence</span>
                  <span className="font-semibold">94%</span>
                </div>

                <div className="h-2 bg-slate-100 rounded-full">
                  <div className="h-2 bg-purple-500 rounded-full w-[94%]" />
                </div>
              </div>

              <div className="border-t border-slate-100 pt-3">
                <p className="text-xs text-slate-400 mb-1">
                  MODEL STATUS
                </p>
                <p className="text-sm font-semibold text-slate-700">
                  Awaiting clinical verification
                </p>
              </div>

            </div>
          </section>

          {/* IMAGE REVIEW */}
          <section className="bg-white rounded-xl border border-slate-200 p-5">

            <h2 className="font-bold text-slate-800 mb-3">
              Fundus Image Review
            </h2>

            <div className="bg-slate-100 rounded-lg aspect-square flex items-center justify-center">
              <div className="text-center text-slate-400">
                <div className="text-4xl mb-2">◎</div>
                <p className="text-sm">Fundus image preview</p>
                <p className="text-xs mt-1">Connect patient imaging data</p>
              </div>
            </div>

            <button className="w-full mt-3 border border-blue-200 text-blue-700 rounded-lg py-2 text-sm font-semibold hover:bg-blue-50">
              View Patient Images
            </button>

          </section>

          {/* SUMMARY */}
          <section className="bg-white rounded-xl border border-slate-200 p-5">

            <h2 className="font-bold text-slate-800 mb-4">
              Diagnosis Summary
            </h2>

            <div className="space-y-3 text-sm">

              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Right Eye</span>
                <span className="font-semibold text-slate-700">
                  {diagnosis.rightEye}
                </span>
              </div>

              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Left Eye</span>
                <span className="font-semibold text-slate-700">
                  {diagnosis.leftEye}
                </span>
              </div>

              <div className="flex justify-between gap-2">
                <span className="text-slate-500">DME</span>
                <span className="font-semibold text-slate-700">
                  {diagnosis.dme}
                </span>
              </div>

              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Findings</span>
                <span className="font-semibold text-slate-700">
                  {findings.length} Selected
                </span>
              </div>

            </div>

            <div className="border-t border-slate-100 mt-4 pt-4">

              <button
                onClick={handleSave}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-lg py-3 font-semibold text-sm"
              >
                Save Diagnosis
              </button>

              <button
                onClick={() => setStatus("Confirmed")}
                className="w-full mt-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg py-3 font-semibold text-sm"
              >
                Confirm Diagnosis
              </button>

            </div>
          </section>

        </div>
      </div>
    </div>
  );
}
