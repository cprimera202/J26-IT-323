
"use client";

import { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

const inputClass =
  "w-full min-w-0 rounded-lg border border-[#D5E2F0] bg-white px-3 py-2 text-sm text-[#10243E] placeholder:text-[#4A607A]/60 outline-none transition focus:border-[#0F52BA] focus:ring-2 focus:ring-[#2B7DE9]/30";

export default function RegisterPage() {
  const { register } = useAuth();

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
    phone: "",
    dateOfBirth: "",
    address: "",
    sex: "",
    nic: ""
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleRegister = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const response = await register(form);
      setSuccess(response.message);
    } catch (err) {
      setError(
        err.response?.data?.message || "Registration failed"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
<main className="min-h-screen h-[100svh] overflow-y-auto lg:overflow-hidden flex items-center justify-center bg-[#F6F9FC] px-3 py-6 sm:px-5">
      <div className="w-full max-w-4xl overflow-hidden rounded-2xl border border-[#D5E2F0] bg-white shadow-[0_8px_30px_rgba(11,46,89,0.10)]">

        {/* Header */}
        <div className="bg-[#0B2E59] px-5 py-4 text-center">
          

          <h1 className="text-xl font-bold text-white">
            Patient Registration
          </h1>

          <p className="mt-1 text-xs text-[#EBF3FC]/80">
            Create your patient account
          </p>
        </div>

        {/* Form */}
        <div className="px-5 py-4 sm:px-7">

          {error && (
            <p className="mb-3 rounded-lg border border-red-200 bg-red-50 p-2 text-sm text-red-700">
              {error}
            </p>
          )}

          {success && (
            <div className="mb-3 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-800">
              <p>{success}</p>
              <Link
                href="/login"
                className="mt-2 inline-block font-semibold text-[#0F52BA] hover:underline"
              >
                Go to login
              </Link>
            </div>
          )}

          {!success && (
            <form
              onSubmit={handleRegister}
              className="grid grid-cols-1 gap-x-5 gap-y-3 md:grid-cols-2"
            >

              {/* Full name */}
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#10243E]">
                  Full Name
                </label>
                <input
                  name="fullName"
                  placeholder="Enter full name"
                  value={form.fullName}
                  onChange={handleChange}
                  maxLength={120}
                  required
                  className={inputClass}
                />
              </div>

              {/* Date of birth */}
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#10243E]">
                  Date of Birth
                </label>
                <input
                  type="date"
                  name="dateOfBirth"
                  value={form.dateOfBirth}
                  onChange={handleChange}
                  max={new Date().toISOString().slice(0, 10)}
                  required
                  className={inputClass}
                />
              </div>

              {/* Address */}
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#10243E]">
                  Residential Address
                </label>
                <input
                  name="address"
                  placeholder="Enter residential address"
                  value={form.address}
                  onChange={handleChange}
                  maxLength={500}
                  required
                  className={inputClass}
                />
              </div>

              {/* Sex */}
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#10243E]">
                  Sex
                </label>
                <select
                  name="sex"
                  value={form.sex}
                  onChange={handleChange}
                  required
                  className={`${inputClass} ${
                    !form.sex ? "text-[#4A607A]/60" : ""
                  }`}
                >
                  <option value="" disabled>Select sex</option>
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              {/* NIC */}
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#10243E]">
                  NIC Number
                </label>
                <input
                  name="nic"
                  placeholder="Enter NIC number"
                  value={form.nic}
                  onChange={handleChange}
                  autoComplete="off"
                  maxLength={12}
                  pattern="([0-9]{9}[vVxX]|[0-9]{12})"
                  title="Enter a valid NIC"
                  required
                  className={inputClass}
                />
              </div>

              {/* Email */}
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#10243E]">
                  Email Address
                </label>
                <input
                  type="email"
                  name="email"
                  placeholder="example@gmail.com"
                  value={form.email}
                  onChange={handleChange}
                  autoComplete="email"
                  required
                  className={inputClass}
                />
              </div>

              {/* Mobile */}
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#10243E]">
                  Mobile Number
                </label>
                <input
                  type="tel"
                  name="phone"
                  placeholder="Enter mobile number"
                  value={form.phone}
                  onChange={handleChange}
                  autoComplete="tel"
                  required
                  className={inputClass}
                />
              </div>

              {/* Password */}
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#10243E]">
                  Password
                </label>
                <input
                  type="password"
                  name="password"
                  placeholder="Minimum 8 characters"
                  value={form.password}
                  onChange={handleChange}
                  autoComplete="new-password"
                  minLength={8}
                  required
                  className={inputClass}
                />
              </div>

              {/* Verification notice */}
              <div className="md:col-span-2 rounded-lg bg-[#EBF3FC] px-3 py-2">
                <p className="text-xs leading-relaxed text-[#4A607A]">
                  Your NIC and registration details will be reviewed
                  by an administrator. You can log in after your
                  account has been verified.
                </p>
              </div>

              {/* Submit */}
              <div className="md:col-span-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-lg bg-[#0F52BA] py-2.5 text-sm font-semibold text-white transition hover:bg-[#2B7DE9] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {loading ? "Registering..." : "Create Account"}
                </button>
              </div>

            </form>
          )}

          {!success && (
            <p className="mt-3 text-center text-sm text-[#4A607A]">
              Already registered?{" "}
              <Link
                href="/login"
                className="font-semibold text-[#0F52BA] hover:underline"
              >
                Login
              </Link>
            </p>
          )}

        </div>
      </div>
    </main>
  );
}
