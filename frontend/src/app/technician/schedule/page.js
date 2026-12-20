"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import ProtectedRoute from "@/components/ProtectedRoute";
import { getMyFundusRequests } from "@/services/technicianApi";

const TIME_SLOTS = [
  { value: "08:00-10:00", label: "8:00 AM – 10:00 AM" },
  { value: "12:00-14:00", label: "12:00 PM – 2:00 PM" },
  { value: "15:00-17:00", label: "3:00 PM – 5:00 PM" }
];

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const toLocalDateKey = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const getRequestDateKey = (date) =>
  date ? String(date).slice(0, 10) : "";

const formatDate = (dateKey, options = {}) => {
  if (!dateKey) return "Date unavailable";

  const date = new Date(`${dateKey}T00:00:00`);
  if (Number.isNaN(date.getTime())) return "Date unavailable";

  return date.toLocaleDateString(undefined, options);
};

export default function TechnicianSchedulePage() {
  const todayKey = toLocalDateKey(new Date());
  const [requests, setRequests] = useState([]);
  const [selectedDate, setSelectedDate] = useState(todayKey);
  const [visibleMonth, setVisibleMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadRequests = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await getMyFundusRequests();
      setRequests(response.requests || []);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          requestError.message ||
          "Unable to load your schedule."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(loadRequests);
  }, [loadRequests]);

  const scheduledRequests = useMemo(
    () => requests.filter((request) => request.scheduledDate && request.timeSlot),
    [requests]
  );
  const appointmentsByDate = useMemo(() => {
    const appointments = new Map();
    scheduledRequests.forEach((request) => {
      const dateKey = getRequestDateKey(request.scheduledDate);
      appointments.set(dateKey, (appointments.get(dateKey) || 0) + 1);
    });
    return appointments;
  }, [scheduledRequests]);
  const selectedDateRequests = useMemo(
    () =>
      scheduledRequests.filter(
        (request) => getRequestDateKey(request.scheduledDate) === selectedDate
      ),
    [scheduledRequests, selectedDate]
  );

  const year = visibleMonth.getFullYear();
  const month = visibleMonth.getMonth();
  const firstWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const calendarDays = [
    ...Array(firstWeekday).fill(null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1)
  ];

  const changeMonth = (amount) => {
    setVisibleMonth((currentMonth) =>
      new Date(currentMonth.getFullYear(), currentMonth.getMonth() + amount, 1)
    );
  };

  const renderCalendar = () => (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Calendar</h2>
          <p className="mt-1 text-sm text-slate-500">
            Select a date to view scheduled tests.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => changeMonth(-1)}
            aria-label="Previous month"
            className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => changeMonth(1)}
            aria-label="Next month"
            className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <p className="mb-4 text-center font-semibold text-slate-800">
        {visibleMonth.toLocaleDateString(undefined, {
          month: "long",
          year: "numeric"
        })}
      </p>

      <div className="grid grid-cols-7 gap-1 text-center">
        {WEEKDAYS.map((weekday) => (
          <span
            key={weekday}
            className="py-2 text-xs font-semibold text-slate-500"
          >
            {weekday}
          </span>
        ))}
        {calendarDays.map((day, index) => {
          if (!day) {
            return <span key={`blank-${index}`} aria-hidden="true" />;
          }

          const dateKey = toLocalDateKey(new Date(year, month, day));
          const appointmentCount = appointmentsByDate.get(dateKey) || 0;
          const selected = dateKey === selectedDate;
          const today = dateKey === todayKey;

          return (
            <button
              key={dateKey}
              type="button"
              onClick={() => setSelectedDate(dateKey)}
              aria-label={`${formatDate(dateKey, {
                weekday: "long",
                month: "long",
                day: "numeric",
                year: "numeric"
              })}${appointmentCount ? `, ${appointmentCount} scheduled tests` : ""}`}
              aria-pressed={selected}
              className={`relative flex h-11 flex-col items-center justify-center rounded-lg text-sm transition ${
                selected
                  ? "bg-blue-700 font-semibold text-white"
                  : today
                    ? "border border-blue-300 font-semibold text-blue-700 hover:bg-blue-50"
                    : "text-slate-700 hover:bg-slate-100"
              }`}
            >
              <span>{day}</span>
              {appointmentCount > 0 && (
                <span
                  className={`absolute bottom-1 h-1 w-1 rounded-full ${
                    selected ? "bg-white" : "bg-orange-500"
                  }`}
                  aria-hidden="true"
                />
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex items-center gap-2 text-xs text-slate-500">
        <span className="h-2 w-2 rounded-full bg-orange-500" aria-hidden="true" />
        Scheduled tests
      </div>
    </section>
  );

  return (
    <ProtectedRoute allowedRoles={["TECHNICIAN"]}>
      <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-800 sm:px-6">
        <div className="mx-auto max-w-6xl">
          <header className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wider text-orange-600">
                Technician Dashboard
              </p>
              <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
                Schedule
              </h1>
              <p className="mt-2 text-sm text-slate-500">
                View Fundus tests by date and time slot.
              </p>
            </div>
            <button
              type="button"
              onClick={loadRequests}
              disabled={loading}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Refreshing..." : "Refresh"}
            </button>
          </header>

          {error && (
            <div
              role="alert"
              className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              <span>{error}</span>
              <button
                type="button"
                onClick={loadRequests}
                disabled={loading}
                className="font-semibold underline disabled:opacity-50"
              >
                Try again
              </button>
            </div>
          )}

          <div className="grid items-start gap-5 lg:grid-cols-[minmax(300px,380px)_1fr]">
            {renderCalendar()}

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">
                    Time Slots
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    {formatDate(selectedDate, {
                      weekday: "long",
                      month: "long",
                      day: "numeric",
                      year: "numeric"
                    })}
                  </p>
                </div>
                <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-semibold text-blue-700">
                  {selectedDateRequests.length}{" "}
                  {selectedDateRequests.length === 1 ? "test" : "tests"}
                </span>
              </div>

              {loading ? (
                <p role="status" className="py-8 text-center text-sm text-slate-500">
                  Loading schedule...
                </p>
              ) : error ? (
                <p className="py-8 text-center text-sm text-slate-500">
                  Schedule unavailable. Try refreshing.
                </p>
              ) : (
                <div className="space-y-3">
                  {TIME_SLOTS.map((timeSlot) => {
                    const slotRequests = selectedDateRequests.filter(
                      (request) => request.timeSlot === timeSlot.value
                    );

                    return (
                      <section
                        key={timeSlot.value}
                        className="rounded-xl border border-slate-200"
                      >
                        <div className="flex items-center justify-between gap-3 border-b border-slate-100 bg-slate-50 px-4 py-3">
                          <h3 className="text-sm font-semibold text-slate-800">
                            {timeSlot.label}
                          </h3>
                          <span className="text-xs text-slate-500">
                            {slotRequests.length}{" "}
                            {slotRequests.length === 1 ? "test" : "tests"}
                          </span>
                        </div>
                        {slotRequests.length === 0 ? (
                          <p className="px-4 py-3 text-sm text-slate-400">
                            No tests scheduled
                          </p>
                        ) : (
                          <ul className="divide-y divide-slate-100">
                            {slotRequests.map((request) => (
                              <li
                                key={request._id}
                                className="flex flex-wrap items-center justify-between gap-2 px-4 py-3"
                              >
                                <div>
                                  <p className="font-mono text-sm font-semibold text-blue-700">
                                    Test ID: {request.testId || "Not assigned"}
                                  </p>
                                  <p className="mt-1 text-sm font-medium text-slate-800">
                                    {request.patientId?.fullName || "Patient name unavailable"}
                                  </p>
                                </div>
                                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium capitalize text-slate-600">
                                  {request.status || "scheduled"}
                                </span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </section>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        </div>
      </main>
    </ProtectedRoute>
  );
}