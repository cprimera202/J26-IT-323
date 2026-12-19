
"use client";

import { usePathname } from "next/navigation";
import DashboardLayout from "@/components/layout/DashboardLayout";

export default function DoctorLayout({ children }) {
  const pathname = usePathname();
  const isPatientContext =
    /^\/doctor\/patients\/[^/]+(?:\/.*)?\/?$/.test(pathname || "");

  return (
    <DashboardLayout
      hideSidebar={!isPatientContext}
      hideSidebarBrand={isPatientContext}
      navOverSidebar={isPatientContext}
      showTopNavLinks
      navItems={[
        { label: "Dashboard", href: "/doctor/dashboard" },
        { label: "My Patients", href: "/doctor/patients" },
         { label: "Appointments", href: "/doctor/Appointments" },
        { label: "Notifications", href: "/doctor/notifications" },
        { label: "Settings", href: "/doctor/patient-images" },
      ]}
    >
      {children}
    </DashboardLayout>
  );
}
