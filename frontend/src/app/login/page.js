"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const user = await login(email, password);

      if (user.role === "DOCTOR") {
        router.push("/doctor/dashboard");
      } else if (user.role === "TECHNICIAN") {
        router.push("/technician/dashboard");
      } else if (user.role === "PATIENT") {
        router.push("/patient/dashboard");
      } else if (user.role === "ADMIN") {
        router.push("/admin/dashboard");
      }

    } catch (err) {
      setError(
        err.response?.data?.message || "Login failed. Try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F6F9FC] px-4 py-10">

      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-[#D5E2F0] bg-white shadow-[0_8px_30px_rgba(11,46,89,0.10)]">

        {/* Brand header */}
        <div className="bg-[#0B2E59] px-8 py-8 text-center">
          

          <h1 className="text-2xl font-bold text-white">
            DR Management System
          </h1>

          <p className="mt-1 text-sm text-[#EBF3FC]/80">
            Sign in to your account
          </p>
        </div>

        {/* Form body */}
        <div className="p-8">

          {error && (
            <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-5">

            <div>
              <label className="mb-2 block text-sm font-medium text-[#10243E]">
                Email Address
              </label>

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                required
                className="w-full rounded-lg border border-[#D5E2F0] bg-white p-3 text-[#10243E] placeholder:text-[#4A607A]/60 outline-none transition focus:border-[#0F52BA] focus:ring-2 focus:ring-[#2B7DE9]/30"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-[#10243E]">
                Password
              </label>

              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
                className="w-full rounded-lg border border-[#D5E2F0] bg-white p-3 text-[#10243E] placeholder:text-[#4A607A]/60 outline-none transition focus:border-[#0F52BA] focus:ring-2 focus:ring-[#2B7DE9]/30"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-[#0F52BA] p-3 font-semibold text-white transition hover:bg-[#2B7DE9] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Signing in..." : "Login"}
            </button>

          </form>

          <div className="mt-6 rounded-lg bg-[#EBF3FC] p-3 text-center text-sm text-[#4A607A]">
            Don't have an account?{" "}
            <Link
              href="/register"
              className="font-semibold text-[#0F52BA] hover:underline"
            >
              Register
            </Link>
          </div>

        </div>
      </div>
    </div>
  );
}
