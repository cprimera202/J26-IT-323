"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import ProtectedRoute from "@/components/ProtectedRoute";

const categories = {
  oct: "OCT",
  octa: "OCTA",
  fundus: "Fundus"
};

export default function PatientTestRequestCategoryPage() {
  const { patientId, category } = useParams();
  const categoryName = categories[category];

  return (
    <ProtectedRoute allowedRoles={["DOCTOR"]}>
      <div className="mx-auto max-w-7xl">
        <Link
          href={`/doctor/patients/${patientId}/test-requests`}
          className="text-sm font-semibold text-blue-700 hover:underline"
        >
          ← All Test Requests
        </Link>
        <div className="mb-6 mt-5">
          <p className="text-sm font-bold uppercase tracking-wider text-blue-700">
            Selected patient · {patientId}
          </p>
          <h1 className="mt-2 text-2xl font-bold text-slate-900">
            {categoryName || "Test Requests"}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {categoryName
              ? `${categoryName} test requests for this patient.`
              : "This test request category was not found."}
          </p>
        </div>
        <section className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <h2 className="text-lg font-semibold text-slate-800">
            {categoryName
              ? `No ${categoryName} requests to display`
              : "Category not found"}
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Requests in this category for the selected patient will appear here.
          </p>
        </section>
      </div>
    </ProtectedRoute>
  );
}
