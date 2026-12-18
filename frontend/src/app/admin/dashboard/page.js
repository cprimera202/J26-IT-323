"use client";

import ProtectedRoute from "@/components/ProtectedRoute";
import { Users, UserPlus } from "lucide-react";
import Link from "next/link";

export default function AdminDashboard() {
  return (
    <ProtectedRoute allowedRoles={["ADMIN"]}>
      <div>
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900">Administrator Dashboard</h1>
          <p className="mt-2 text-slate-500">
            Manage system users and staff accounts.
          </p>
        </div>
        <div className="grid md:grid-cols-2 gap-6">

          

 
        </div>
      </div>
    </ProtectedRoute>
  );
}