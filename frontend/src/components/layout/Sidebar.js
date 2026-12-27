"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  Bell,
  Calendar,
  CalendarPlus,
  ClipboardList,
  Eye,
  FileText,
  FlaskConical,
  History,
  LayoutDashboard,
  Pill,
  ScanLine,
  Settings,
  ShieldCheck,
  Stethoscope,
  ScanEye,
  Upload,
  User,
  Users,
  Wrench,
  Syringe,
  
  
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { getMyPatients } from "@/services/doctorApi";

const menus = {
  ADMIN: [
    { label: "Dashboard", href: "/admin/dashboard", icon: "dashboard" },
    { label: "Patients", href: "/admin/patient-management", icon: "users" },
    { label: "staff", href: "/admin/create-staff", icon: "doctor" },   
    { label: "Notifications", href: "/patient/notifications", icon: "bell" },
    { label: "Settings", href: "/admin/settings", icon: "wrench" },
  ],

 

  TECHNICIAN: [
    { label: "Dashboard", href: "/technician/dashboard", icon: "dashboard" },
    { label: "Text-Request", href: "/technician/text-requests", icon: "assignment" },
    { label: "Schedule", href: "/technician/schedule", icon: "calendar" },
    { label: "Medical Reports", href: "/technician/medical-reports", icon: "reports" },
    { label: "Notifications", href: "/technician/notifications", icon: "bell" },
    { label: "My Profile", href: "/technician/profile", icon: "user" },
  ],

  PATIENT: [
    { label: "Dashboard", href: "/patient/dashboard", icon: "dashboard" },
    { label: "Clinic Visits", href: "/patient/medical-reports", icon: "calendarPlus" },
      { label: "Laboratory Orders", href: "/patient/Labtest", icon: "flask" },
    { label: "Eye Examination Orders", href: "/patient/investigations", icon: "scanEye" },  
    { label: "Treatment Plans", href: "/patient/treatment-plans", icon: "clipboardList" },
    { label: "Prescriptions", href: "/patient/prescriptions", icon: "pill" },   
    { label: "Notifications", href: "/patient/notifications", icon: "bell" },
    { label: "My Profile", href: "/patient/profile", icon: "user" },
  ],
};

const icons = {
  dashboard: LayoutDashboard,
  users: Users,
  doctor: Stethoscope,
  flask: FlaskConical,
  assignment: ClipboardList,
  shield: ShieldCheck,
  reports: FileText,
  settings: Settings,
  eye: Eye,
  scan: ScanLine,
  history: History,
  bell: Bell,
  user: User,
  upload: Upload,
  pill: Pill,
  wrench: Wrench,
  calendar: Calendar,
  activity: Activity,
  calendarPlus: CalendarPlus,
    scanEye: ScanEye,
    syringe: Syringe,
 clipboardList: ClipboardList,
 stethoscope: Stethoscope,
};

function MenuIcon({ name }) {
  const Icon = icons[name] || LayoutDashboard;

  return <Icon className="h-5 w-5 shrink-0" strokeWidth={1.7} aria-hidden="true" />;
}

export default function Sidebar({
  mobileOpen,
  setMobileOpen,
  collapsed,
  setCollapsed,
  hideBrand = false,
  belowTopNav = false,
}) {
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [patientLoading, setPatientLoading] = useState(false);
  const [patientError, setPatientError] = useState("");
  const pathname = usePathname();
  const router = useRouter();
  const auth = useAuth();

  const user = auth?.user;
  const logout = auth?.logout;

  const role = user?.role?.toUpperCase();
  const patientId =
    role === "DOCTOR"
      ? pathname?.match(/^\/doctor\/patients\/([^/]+)(?:\/|$)/)?.[1]
      : null;
  const [expandedMenus, setExpandedMenus] = useState({});
  const patientRequestsHref = patientId
    ? `/doctor/patients/${patientId}/test-requests`
    : "";
  const menuItems = role === "DOCTOR" && patientId
    ? [
         { label: "Dashboard", href: `/doctor/patients/${patientId}/dashboard`, icon: "dashboard" },
        { label: "Patient Records", href: `/doctor/patients/${patientId}/records`, icon: "users" },
         { label: "Diagnosis", href: `/doctor/patients/${patientId}/diagnosis`,   icon: "stethoscope" },
        { label: "Laboratory Investigations", href: `/doctor/patients/${patientId}/laboratory-investigations`,   icon: "flask"},
   { label: "Imaging Investigations", href: `/doctor/patients/${patientId}/imaging`,   icon: "eye" },

        { label :"Other Clinical Investigations", href: `/doctor/patients/${patientId}/other`, icon: "activity" },
          {
            label: "Scans Analysis",
          href: patientRequestsHref,
          icon: "scan",
          children: [
            { label: "OCT", href: `${patientRequestsHref}/oct` },
            { label: "OCTA", href: `${patientRequestsHref}/octa` },
            { label: "Fundus", href: `/doctor/patients/${patientId}/imaging/fundus` }
          ]
        },
              { label: "Treatment Plans", href: `/doctor/patients/${patientId}/treatment`,   icon: "clipboardList" },
                 { label: "Prescriptions", href: `/doctor/patients/${patientId}/prescription`,   icon: "pill" },
              { label: "Surgery", href: `/doctor/patients/${patientId}/surgery`,   icon: "syringe" },
      ]
    : menus[role] || [];

  useEffect(() => {
    if (!patientId) {
      setSelectedPatient(null);
      setPatientError("");
      return;
    }

    let active = true;
    setPatientLoading(true);
    setPatientError("");

    getMyPatients()
      .then((result) => {
        if (!active) return;
        const patient = (result.patients || []).find(
          (item) => String(item._id) === String(patientId)
        );

        if (patient) {
          setSelectedPatient(patient);
        } else {
          setPatientError("Patient not found.");
        }
      })
      .catch((error) => {
        if (!active) return;
        console.error("Unable to load selected patient for sidebar:", error);
        setPatientError("Unable to load patient.");
      })
      .finally(() => {
        if (active) setPatientLoading(false);
      });

    return () => {
      active = false;
    };
  }, [patientId]);

  const handleLogout = async () => {
    try {
      if (logout) {
        await logout();
      }
      setMobileOpen(false);
      router.push("/login");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const roleLabel = {
    ADMIN: "Administrator",
    DOCTOR: "Medical Doctor",
    TECHNICIAN: "Lab Technician",
    PATIENT: "Patient",
  };

  return (
    <>
      {/* Mobile overlay */}
      {mobileOpen && (
        <button
          aria-label="Close sidebar"
          onClick={() => setMobileOpen(false)}
          className={`fixed inset-x-0 bottom-0 z-40 bg-[#0B2E59]/50 lg:hidden ${
            belowTopNav ? "top-[70px]" : "top-0"
          }`}
        />
      )}

      <aside
        className={`
          fixed left-0 z-50 flex flex-col
          border-r border-[#D5E2F0] bg-white
          transition-all duration-300 ease-in-out
          ${belowTopNav ? "top-[70px] bottom-0" : "inset-y-0"}
          ${collapsed ? "w-[76px]" : "w-[260px]"}
          ${mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
        `}
      >
        {/* Brand */}
        <div
          className={`flex shrink-0 items-center px-4 ${
            hideBrand
              ? "hidden"
              : "h-[70px] justify-between border-b border-[#D5E2F0]"
          }`}
        >
          {!hideBrand && (
            <Link
              href={`/${role?.toLowerCase() || "patient"}/dashboard`}
              onClick={() => setMobileOpen(false)}
              className="flex min-w-0 items-center gap-3"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0F52BA] text-white shadow-lg shadow-[#0F52BA]/25">
                <MenuIcon name="eye" />
              </div>

              {!collapsed && (
                <div className="min-w-0">
                  <h1 className="truncate text-base font-bold text-[#0B2E59]">
                    RetinaCare
                  </h1>
                  <p className="text-[10px] font-medium tracking-wider text-[#4A607A]">
                    MANAGEMENT SYSTEM
                  </p>
                </div>
              )}
            </Link>
          )}

          {!hideBrand && (
            <button
              onClick={() => setCollapsed(!collapsed)}
              className="hidden rounded-lg p-2 text-[#4A607A] transition hover:bg-[#EBF3FC] hover:text-[#0B2E59] lg:block"
              title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              <svg
                className={`h-4 w-4 transition-transform ${collapsed ? "rotate-180" : ""}`}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="m15 18-6-6 6-6" />
              </svg>
            </button>
          )}

          {!hideBrand && (
            <button
              onClick={() => setMobileOpen(false)}
              className="rounded-lg p-2 text-[#4A607A] hover:bg-[#EBF3FC] lg:hidden"
              aria-label="Close menu"
            >
              ✕
            </button>
          )}
        </div>


        {/* Navigation */}
        <nav
          className={`flex-1 overflow-y-auto px-3 ${
            hideBrand ? "py-2" : "py-5"
          }`}
        >
          {patientId && !collapsed && (
            <div
              className="mb-4 flex items-center justify-between gap-2"
              title={
                selectedPatient
                  ? `${selectedPatient.fullName} (${selectedPatient.patientCode || "ID unavailable"})`
                  : undefined
              }
            >
              <div className={`min-w-0 ${collapsed ? "text-center" : ""}`}>
                <p className="truncate text-sm font-semibold text-[#0B2E59]">
                  {patientLoading
                    ? "Loading patient..."
                    : selectedPatient?.fullName || patientError}
                </p>
                <p className="mt-1 truncate font-mono text-xs text-[#1D4ED8]">
                  {selectedPatient?.patientCode || (patientLoading ? "Loading ID..." : "")}
                </p>
              </div>
              <div className="flex shrink-0 items-center">
                <button
                  onClick={() => setCollapsed(!collapsed)}
                  className="hidden rounded-lg p-2 text-[#4A607A] transition hover:bg-[#EBF3FC] hover:text-[#0B2E59] lg:block"
                  title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                  aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                >
                  <svg
                    className={`h-4 w-4 transition-transform ${collapsed ? "rotate-180" : ""}`}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="m15 18-6-6 6-6" />
                  </svg>
                </button>
                <button
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg p-2 text-[#4A607A] hover:bg-[#EBF3FC] lg:hidden"
                  aria-label="Close menu"
                >
                  ✕
                </button>
              </div>
            </div>
          )}
          {patientId && collapsed && (
            <button
              onClick={() => setCollapsed(false)}
              className="mb-4 flex w-full justify-center rounded-lg p-2 text-[#4A607A] transition hover:bg-[#EBF3FC] hover:text-[#0B2E59] lg:flex"
              title="Expand sidebar"
              aria-label="Expand sidebar"
            >
              <svg
                className="h-4 w-4 rotate-180"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="m15 18-6-6 6-6" />
              </svg>
            </button>
          )}

       

          <div className="space-y-1">
            {menuItems.map((item) => {
              const active =
                pathname === item.href ||
                (item.href !== `/${role?.toLowerCase()}/dashboard` &&
                  pathname.startsWith(`${item.href}/`));
              const childActive = item.children?.some(
                (child) => pathname === child.href
              );
              const expanded = item.children
                ? expandedMenus[item.href] ?? childActive
                : false;

              return (
                <div key={item.href}>
                  <div className="flex items-center">
                    <Link
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      title={collapsed ? item.label : ""}
                      className={`
                        group flex min-w-0 flex-1 items-center gap-3 rounded-xl px-3 py-3
                        text-sm font-medium transition-all
                        ${
                          active
                            ? "bg-[#0F52BA] text-white shadow-md shadow-[#0F52BA]/25"
                            : "text-[#4A607A] hover:bg-[#EBF3FC] hover:text-[#0F52BA]"
                        }
                        ${collapsed ? "justify-center" : ""}
                      `}
                    >
                      <MenuIcon name={item.icon} />
                      {!collapsed && <span className="truncate">{item.label}</span>}
                    </Link>
                    {item.children && !collapsed && (
                      <button
                        type="button"
                        aria-label={`${expanded ? "Collapse" : "Expand"} ${item.label}`}
                        aria-expanded={Boolean(expanded)}
                        onClick={() =>
                          setExpandedMenus((current) => ({
                            ...current,
                            [item.href]: !expanded
                          }))
                        }
                        className="rounded-lg p-2 text-[#4A607A] hover:bg-[#EBF3FC] hover:text-[#0F52BA]"
                      >
                        <svg
                          viewBox="0 0 24 24"
                          className={`h-4 w-4 transition-transform ${expanded ? "rotate-180" : ""}`}
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          aria-hidden="true"
                        >
                          <path d="m6 9 6 6 6-6" />
                        </svg>
                      </button>
                    )}
                  </div>
                  {item.children && expanded && !collapsed && (
                    <div className="ml-8 mt-1 space-y-1 border-l border-[#D5E2F0] pl-3">
                      {item.children.map((child) => {
                        const childIsActive = pathname === child.href;
                        return (
                          <Link
                            key={child.href}
                            href={child.href}
                            onClick={() => setMobileOpen(false)}
                            className={`block rounded-lg px-3 py-2 text-sm transition ${
                              childIsActive
                                ? "bg-[#EBF3FC] font-semibold text-[#0F52BA]"
                                : "text-[#4A607A] hover:bg-[#EBF3FC] hover:text-[#0F52BA]"
                            }`}
                          >
                            {child.label}
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </nav>

       
      </aside>
    </>
  );
}