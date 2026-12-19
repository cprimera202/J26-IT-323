"use client";

import { useState } from "react";

const investigations = [
  {
    category: "Diabetes Monitoring",
    tests: [
      { id: "FBS", name: "Fasting Blood Sugar (FBS)", unit: "mg/dL" },
      { id: "RBS", name: "Random Blood Sugar (RBS)", unit: "mg/dL" },
      { id: "HbA1c", name: "HbA1c", unit: "%" },
      { id: "PPBS", name: "Postprandial Blood Sugar (PPBS)", unit: "mg/dL" },
    ],
  },
  {
    category: "Kidney Function",
    tests: [
      { id: "CREATININE", name: "Serum Creatinine", unit: "mg/dL" },
      { id: "EGFR", name: "Estimated GFR (eGFR)", unit: "mL/min/1.73m²" },
      { id: "UACR", name: "Urine Albumin Creatinine Ratio (UACR)", unit: "mg/g" },
    ],
  },
  {
    category: "Lipid Profile",
    tests: [
      { id: "LIPID", name: "Lipid Profile", unit: "Multiple values" },
    ],
  },
];

export default function EssentialInvestigations() {
  const [selected, setSelected] = useState([]);
  const [requestDate, setRequestDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [notes, setNotes] = useState("");

  const allTests = investigations.flatMap((group) => group.tests);

  const toggleTest = (id) => {
    setSelected((prev) =>
      prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id]
    );
  };

  const toggleAll = () => {
    setSelected((prev) =>
      prev.length === allTests.length
        ? []
        : allTests.map((test) => test.id)
    );
  };

  const handleSubmit = () => {
    if (selected.length === 0) {
      alert("Please select at least one investigation.");
      return;
    }

    const requestData = {
      category: "Essential Laboratory Investigations",
      requestedDate: requestDate,
      investigations: allTests.filter((test) =>
        selected.includes(test.id)
      ),
      notes,
    };

    console.log("Investigation Request:", requestData);
    alert("Investigation request prepared successfully!");
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="mx-auto max-w-5xl">

        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-800">
            Laboratory Investigations
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Select essential laboratory tests for the patient.
          </p>
        </div>

        {/* Main Card */}
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm md:p-7">

          {/* Summary */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-gray-800">
                Essential Laboratory Tests
              </h2>
              <p className="text-sm text-gray-500">
                Select the required investigations.
              </p>
            </div>

            <div className="rounded-lg bg-orange-50 px-4 py-2">
              <span className="text-sm font-semibold text-orange-600">
                {selected.length} / {allTests.length} Selected
              </span>
            </div>
          </div>

          {/* Select All */}
          <div className="mb-5 flex items-center justify-between rounded-lg border border-gray-200 bg-gray-50 p-4">
            <span className="font-medium text-gray-700">
              Select All Investigations
            </span>

            <input
              type="checkbox"
              checked={selected.length === allTests.length}
              onChange={toggleAll}
              className="h-5 w-5 accent-orange-500"
            />
          </div>

          {/* Investigation Categories */}
          <div className="space-y-6">
            {investigations.map((group) => (
              <div
                key={group.category}
                className="overflow-hidden rounded-lg border border-gray-200"
              >
                <div className="border-b border-gray-200 bg-gray-50 px-4 py-3">
                  <h3 className="font-semibold text-gray-800">
                    {group.category}
                  </h3>
                </div>

                <div className="divide-y divide-gray-100">
                  {group.tests.map((test) => {
                    const isSelected = selected.includes(test.id);

                    return (
                      <label
                        key={test.id}
                        className={`flex cursor-pointer items-center justify-between gap-3 p-4 transition ${
                          isSelected
                            ? "bg-orange-50"
                            : "hover:bg-gray-50"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => toggleTest(test.id)}
                            className="h-5 w-5 accent-orange-500"
                          />

                          <div>
                            <p className="text-sm font-medium text-gray-800">
                              {test.name}
                            </p>
                            <p className="mt-1 text-xs text-gray-500">
                              Unit: {test.unit}
                            </p>
                          </div>
                        </div>

                        {isSelected && (
                          <span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-medium text-orange-700">
                            Selected
                          </span>
                        )}
                      </label>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Request Details */}
          <div className="mt-7 space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Requested Date
              </label>
              <input
                type="date"
                value={requestDate}
                onChange={(e) => setRequestDate(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-orange-500 md:w-64"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Doctor's Notes (Optional)
              </label>
              <textarea
                rows="3"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Enter additional investigation instructions..."
                className="w-full rounded-lg border border-gray-300 p-3 text-sm outline-none focus:border-orange-500"
              />
            </div>
          </div>

          {/* Footer Buttons */}
          <div className="mt-7 flex flex-col-reverse justify-between gap-3 border-t border-gray-200 pt-5 sm:flex-row">
            <button
              onClick={() => {
                setSelected([]);
                setNotes("");
              }}
              className="rounded-lg border border-gray-300 px-5 py-3 text-sm font-medium text-gray-600 hover:bg-gray-50"
            >
              Clear Selection
            </button>

            <button
              onClick={handleSubmit}
              disabled={selected.length === 0}
              className="rounded-lg bg-orange-500 px-6 py-3 text-sm font-semibold text-white hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Submit Investigation Request
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}

