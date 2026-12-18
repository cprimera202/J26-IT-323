"use client";

import Link from "next/link";
import ProtectedRoute from "@/components/ProtectedRoute";
import { FileText, Activity, HeartPulse } from "lucide-react";

export default function PatientDashboard() {
  return (
    <ProtectedRoute allowedRoles={["PATIENT"]}>
      <div>
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900">Patient Dashboard</h1>
          <p className="mt-2 text-slate-500">
            View your health information and DR screening results.
          </p>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
        

          <Link href="/patient/medical-reports" className="block">
            <DashboardCard
              icon={<FileText size={30} />}
              title="Medical Reports"
              description="View doctor-reviewed medical reports."
            />
          </Link>
        </div>
      </div>
    </ProtectedRoute>
  );
}

function DashboardCard({ icon, title, description }) {
  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border hover:shadow-md transition-shadow h-full">
      <div className="text-purple-600 mb-4">{icon}</div>
      <h3 className="font-bold text-lg">{title}</h3>
      <p className="text-gray-500 text-sm mt-2">{description}</p>
    </div>
  );
}