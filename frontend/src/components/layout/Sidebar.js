"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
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
    { label: "Medical Reports", href: "/patient/medical-reports", icon: "reports" },
    { label: "Health History", href: "/patient/health-history", icon: "history" },
    { label: "Lab Test", href: "/patient/Labtest", icon: "flask" },
    { label: "Prescriptions", href: "/patient/prescriptions", icon: "pill" },   
    { label: "Notifications", href: "/patient/notifications", icon: "bell" },
    { label: "My Profile", href: "/patient/profile", icon: "user" },
  ],
};

const iconPaths = {
  dashboard: "M3 3h8v8H3z M13 3h8v5h-8z M13 10h8v11h-8z M3 13h8v8H3z",
  users: "M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M20 8v6 M23 11h-6",
  doctor: "M12 3a4 4 0 0 0-4 4v2a4 4 0 0 0 8 0V7a4 4 0 0 0-4-4 M5 21a7 7 0 0 1 14 0 M19 8v6 M16 11h6",
  flask: "M9 3h6 M10 3v7l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3 M8 15h8",
  assignment: "M8 3h8l2 2h3v16H3V5h3z M9 12h6 M9 16h6",
  shield: "M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11 M9 12l2 2 4-4",
  reports: "M6 2h9l5 5v15H6z M14 2v6h6 M9 13h8 M9 17h8",
  settings: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8 M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-1.7 2.9-.2-.1a1.7 1.7 0 0 0-1.8.2l-.2.1h-3.4l-.1-.2a1.7 1.7 0 0 0-1.7-.8l-.2.1-2.9-1.7.1-.2a1.7 1.7 0 0 0-.2-1.8l-.1-.2v-3.4l.2-.1a1.7 1.7 0 0 0 .8-1.7l-.1-.2 1.7-2.9.2.1a1.7 1.7 0 0 0 1.8-.2l.2-.1h3.4l.1.2a1.7 1.7 0 0 0 1.7.8l.2-.1 2.9 1.7-.1.2a1.7 1.7 0 0 0 .2 1.8l.1.2v3.4z",
  eye: "M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12 M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6",
  scan: "M3 8V4h4 M17 4h4v4 M21 16v4h-4 M7 20H3v-4 M7 12h10 M12 7v10",
  history: "M3 12a9 9 0 1 0 3-6.7L3 8 M3 3v5h5 M12 7v5l4 2",
  bell: "M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9 M10 21h4",
  user: "M20 21a8 8 0 0 0-16 0 M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8",
  upload: "M12 16V3 M7 8l5-5 5 5 M4 16v5h16v-5",
  pill: "M10.5 20.5a5.5 5.5 0 0 1-7.8-7.8l8.5-8.5a5.5 5.5 0 0 1 7.8 7.8l-8.5 8.5z M8.5 8.5l7 7",
  wrench: "M14.7 6.3a5 5 0 0 0-6.4 6.4L3 18a2.12 2.12 0 0 0 3 3l5.3-5.3a5 5 0 0 0 6.4-6.4L14 13l-3-3z",
  calendar: "M8 2v4 M16 2v4 M3 10h18 M5 4h14a2 2 0 0 1 2 2v14H3V6a2 2 0 0 1 2-2z",
  activity: "M22 12h-4l-3 9L9 3l-3 9H2",
scan: "M3 7V5a2 2 0 0 1 2-2h2 M17 3h2a2 2 0 0 1 2 2v2 M21 17v2a2 2 0 0 1-2 2h-2 M7 21H5a2 2 0 0 1-2-2v-2 M7 12h10 M12 7v10",};

function MenuIcon({ name }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={iconPaths[name] || iconPaths.dashboard} />
    </svg>
  );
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
        { label: "Patient Details", href: `/doctor/patients/${patientId}`, icon: "users" },
        { label: "Laboratory Investigations", href: `/doctor/patients/${patientId}/laboratory-investigations`,   icon: "flask"},
        { label: "Ophthalmic Examinations", href: `/doctor/patients/${patientId}/ophthalmic-examinations`,   icon: "eye" },
      
        { label :"Other Clinical Investigations", href: `/doctor/patients/${patientId}/other`, icon: "activity" },
          {
            label: "Imaging Investigations",
          href: patientRequestsHref,
          icon: "scan",
          children: [
            { label: "OCT", href: `${patientRequestsHref}/oct` },
            { label: "OCTA", href: `${patientRequestsHref}/octa` },
            { label: "Fundus", href: `/doctor/patients/${patientId}/imaging/fundus` }
          ]
        }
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