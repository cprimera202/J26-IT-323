
"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import Image from "next/image";
import { Eye, LogOut, UserRound } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import Sidebar from "./Sidebar";

export default function DashboardLayout({
  title,
  description,
  children,
  hideSidebar = false,
  hideSidebarBrand = false,
  navOverSidebar = false,
  navItems = [],
  showTopNavLinks = hideSidebar,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const { user, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const handleLogout = () => {
    logout();
    router.replace("/login");
  };

  const roleLabel = {
    ADMIN: "Administrator",
    DOCTOR: "Doctor",
    TECHNICIAN: "Laboratory Technician",
    PATIENT: "Patient"
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {!hideSidebar && (
        <Sidebar
          mobileOpen={mobileOpen}
          setMobileOpen={setMobileOpen}
          collapsed={collapsed}
          setCollapsed={setCollapsed}
          hideBrand={hideSidebarBrand}
          belowTopNav={navOverSidebar}
        />
      )}

      {/* Main content */}
      <div
        className={`min-h-screen transition-all duration-300 ${
          hideSidebar ? "" : collapsed ? "lg:ml-[76px]" : "lg:ml-[260px]"
        } ${navOverSidebar ? "pt-[70px]" : ""}`}
      >
        {/* Top navbar */}
        <header
          className={`${
            navOverSidebar ? "fixed inset-x-0 top-0" : "sticky top-0"
          } z-[60] flex h-[70px] items-center justify-between border-b border-slate-200 bg-white/95 px-4 shadow-sm backdrop-blur sm:px-6`}
        >
          {showTopNavLinks ? (
            <Link
              href="/doctor/dashboard"
              className="flex items-center gap-2 text-[#0B2E59]"
              aria-label="RetinaCare doctor dashboard"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0F52BA] text-white">
                <Eye className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="hidden text-base font-bold sm:inline">RetinaCare</span>
            </Link>
          ) : (
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMobileOpen(true)}
                className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
                aria-label="Open sidebar"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-6 w-6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                >
                  <path d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
            </div>
          )}

          <div className="flex items-center gap-3">
            {showTopNavLinks && navItems.length > 0 && (
              <nav
                className="mr-1 hidden items-center gap-1 lg:flex"
                aria-label="Doctor navigation"
              >
                {navItems.map((item) => {
                  const active =
                    pathname === item.href ||
                    (item.href !== "/doctor/dashboard" &&
                      pathname.startsWith(`${item.href}/`));

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
                        active
                          ? "bg-blue-50 text-blue-700"
                          : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                      }`}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
            )}

            <div className="hidden text-right sm:block">
              <p className="max-w-48 truncate text-sm font-semibold text-slate-800">
                {user?.fullName || "User"}
              </p>
              <p className="text-xs text-slate-500">
                {roleLabel[user?.role] || user?.role || "Account"}
              </p>
            </div>

            {user?.profilePicture?.secureUrl ? (
              <Image
                src={user.profilePicture.secureUrl}
                alt={`${user.fullName || "User"} profile`}
                width={40}
                height={40}
                unoptimized
                className="h-10 w-10 rounded-full object-cover"
              />
            ) : (
              <div
                className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-blue-700"
                aria-label="Profile picture unavailable"
              >
                {user?.fullName ? (
                  <span className="text-sm font-semibold">
                    {user.fullName.charAt(0).toUpperCase()}
                  </span>
                ) : (
                  <UserRound className="h-5 w-5" aria-hidden="true" />
                )}
              </div>
            )}

            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-2 rounded-lg bg-red-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-red-700"
            >
              <LogOut size={16} aria-hidden="true" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </header>

        {showTopNavLinks && navItems.length > 0 && (
          <nav
            className="relative z-[60] flex gap-2 overflow-x-auto border-b border-slate-200 bg-white px-4 py-2 lg:hidden"
            aria-label="Doctor navigation"
          >
            {navItems.map((item) => {
              const active =
                pathname === item.href ||
                (item.href !== "/doctor/dashboard" &&
                  pathname.startsWith(`${item.href}/`));

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`shrink-0 rounded-lg px-3 py-2 text-sm font-medium ${
                    active
                      ? "bg-blue-50 text-blue-700"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        )}

        {/* Page content */}
        <main className="p-4 sm:p-6 lg:p-7">
          {(title || description) && (
            <div className="mb-6">
              {title && (
                <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
              )}
              {description && (
                <p className="mt-2 text-slate-500">{description}</p>
              )}
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
