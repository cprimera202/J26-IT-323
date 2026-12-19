"use client";

import ProtectedRoute from "@/components/ProtectedRoute";
import { useParams } from "next/navigation";

export default function DoctorTestRequestsPage() {
  const { patientId } = useParams();

  return (
    <ProtectedRoute allowedRoles={["DOCTOR"]}>
      <div className="mx-auto max-w-7xl">
        <div className="mb-6">
          <p className="text-sm font-bold uppercase tracking-wider text-blue-700">
            Doctor Dashboard · Patient {patientId}
          </p>
          <h1 className="mt-2 text-2xl font-bold text-slate-900">
            Test Requests
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Review test requests for this selected patient.
          </p>
        </div>

        <section className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <h2 className="text-lg font-semibold text-slate-800">
            Test requests will appear here
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Test requests for this patient will appear here.
          </p>
        </section>
      </div>
    </ProtectedRoute>
  );
}
