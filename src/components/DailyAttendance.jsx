import { useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Calendar,
  CheckCheck,
  RotateCcw,
  Search,
  UserPlus,
  Users,
  IndianRupee,
  ClipboardCheck,
  X,
} from "lucide-react";
import {
  ATTENDANCE_OPTIONS,
  getTodayDate,
  shiftDate,
  formatDisplayDate,
} from "../utils/dateHelpers";

function getInitials(name = "") {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");
}

function formatINR(value) {
  return Number(value || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  });
}

function formatHaziri(value) {
  return Number(Number(value || 0).toFixed(2));
}

export default function DailyAttendance({
  workers,
  attendance,
  selectedDate,
  onDateChange,
  onMarkAttendance,
  onBulkMark,
  onAddWorker,
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all"); // 'all' | 'unmarked' | 'present' | 'absent'
  const [confirmClear, setConfirmClear] = useState(false);

  const today = getTodayDate();
  const isToday = selectedDate === today;
  const dayRecord = attendance[selectedDate] || {};

  // Daily Summary Calculations
  const summary = useMemo(() => {
    let presentCount = 0;
    let absentCount = 0;
    let unmarkedCount = 0;
    let totalHaziri = 0;
    let totalWage = 0;

    workers.forEach((worker) => {
      const val = dayRecord[worker.id];
      if (val === undefined || val === null) {
        unmarkedCount += 1;
      } else if (val === 0) {
        absentCount += 1;
      } else {
        presentCount += 1;
        totalHaziri += val;
        totalWage += val * Number(worker.dailyRate || 0);
      }
    });

    return {
      presentCount,
      absentCount,
      unmarkedCount,
      markedCount: presentCount + absentCount,
      totalHaziri: formatHaziri(totalHaziri),
      totalWage,
    };
  }, [workers, dayRecord]);

  // Search + Status Filter
  const filteredWorkers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return workers.filter((worker) => {
      const val = dayRecord[worker.id];
      const isMarked = val !== undefined && val !== null;

      if (statusFilter === "unmarked" && isMarked) return false;
      if (statusFilter === "present" && (!isMarked || val === 0)) return false;
      if (statusFilter === "absent" && val !== 0) return false;

      if (!q) return true;
      return (
        worker.name.toLowerCase().includes(q) ||
        (worker.role || "").toLowerCase().includes(q)
      );
    });
  }, [workers, dayRecord, searchQuery, statusFilter]);

  const handleToggleAttendance = (workerId, optionValue) => {
    const currentValue = dayRecord[workerId];
    // Agar same option par dobara click ho to unmark (null) kar dein
    const nextValue = currentValue === optionValue ? null : optionValue;
    onMarkAttendance(selectedDate, workerId, nextValue);
  };

  return (
    <div className="space-y-5">
      {/* Date Navigation Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          {/* Prev / Display Date / Next */}
          <div className="flex items-center justify-between sm:justify-start gap-2">
            <button
              type="button"
              onClick={() => {
                setConfirmClear(false);
                onDateChange(shiftDate(selectedDate, -1));
              }}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              aria-label="Previous day"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <div className="text-center sm:text-left px-2">
              <div className="flex items-center justify-center sm:justify-start gap-2">
                <h2 className="text-base sm:text-lg font-bold text-slate-800">
                  {formatDisplayDate(selectedDate)}
                </h2>
                {isToday && (
                  <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
                    Today
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500">
                Marked:{" "}
                <span className="font-semibold text-slate-700">
                  {summary.markedCount}
                </span>{" "}
                / {workers.length} workers
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setConfirmClear(false);
                onDateChange(shiftDate(selectedDate, 1));
              }}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              aria-label="Next day"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>

          {/* Date Picker + Today Button */}
          <div className="flex items-center justify-end gap-2">
            <div className="relative flex-1 sm:flex-initial">
              <Calendar className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => {
                  if (e.target.value) {
                    setConfirmClear(false);
                    onDateChange(e.target.value);
                  }
                }}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-2 text-sm font-medium text-slate-700 outline-none focus:border-blue-500 focus:bg-white"
              />
            </div>

            {!isToday && (
              <button
                type="button"
                onClick={() => {
                  setConfirmClear(false);
                  onDateChange(today);
                }}
                className="rounded-xl bg-blue-50 px-3.5 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-100 transition-colors cursor-pointer"
              >
                Today
              </button>
            )}
          </div>
        </div>

        {/* Daily Summary KPI Cards */}
        <div className="mt-4 grid grid-cols-2 lg:grid-cols-4 gap-3 pt-4 border-t border-slate-100">
          <div className="rounded-xl bg-emerald-50/70 border border-emerald-100 p-3">
            <p className="text-xs font-medium text-emerald-700">
              Present Workers
            </p>
            <p className="mt-1 text-xl font-bold text-emerald-900">
              {summary.presentCount}
              <span className="text-xs font-medium text-emerald-600">
                {" "}
                / {workers.length}
              </span>
            </p>
          </div>

          <div className="rounded-xl bg-red-50/70 border border-red-100 p-3">
            <p className="text-xs font-medium text-red-700">
              Absent / Unmarked
            </p>
            <p className="mt-1 text-xl font-bold text-red-900">
              {summary.absentCount}
              <span className="text-xs font-medium text-slate-500">
                {" "}
                • {summary.unmarkedCount} baaki
              </span>
            </p>
          </div>

          <div className="rounded-xl bg-blue-50/70 border border-blue-100 p-3">
            <p className="text-xs font-medium text-blue-700">
              Aaj ki Total Haziri
            </p>
            <p className="mt-1 text-xl font-bold text-blue-900">
              {summary.totalHaziri}
            </p>
          </div>

          <div className="rounded-xl bg-purple-50/70 border border-purple-100 p-3">
            <p className="text-xs font-medium text-purple-700">
              Aaj ka Total Kharcha
            </p>
            <p className="mt-1 flex items-center text-xl font-bold text-purple-900">
              <IndianRupee className="h-4.5 w-4.5" />
              {formatINR(summary.totalWage)}
            </p>
          </div>
        </div>
      </div>

      {/* Empty State if no workers */}
      {workers.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-white p-10 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
            <Users className="h-6 w-6" />
          </div>
          <h3 className="text-base font-semibold text-slate-800">
            Attendance lagane ke liye pehle worker add karein
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Workers add karne ke baad aap roz unki Single, Dedhi (1.5) ya Double
            (2) haziri laga payenge.
          </p>
          <button
            type="button"
            onClick={onAddWorker}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors cursor-pointer"
          >
            <UserPlus className="h-4 w-4" />
            Pehla Worker Jodein
          </button>
        </div>
      ) : (
        <>
          {/* Quick Actions + Search + Filters */}
          <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              {/* Search */}
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Worker ka naam search karein..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-9 py-2 text-sm text-slate-800 outline-none focus:border-blue-500 focus:bg-white"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-slate-400 hover:bg-slate-200 hover:text-slate-600 cursor-pointer"
                    aria-label="Clear search"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              {/* Bulk Actions */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setConfirmClear(false);
                    onBulkMark(selectedDate, 1);
                  }}
                  className="inline-flex flex-1 sm:flex-initial items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-emerald-700 transition-colors cursor-pointer"
                >
                  <CheckCheck className="h-4 w-4" />
                  Sabko Single (1)
                </button>

                {summary.markedCount > 0 &&
                  (confirmClear ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setConfirmClear(false)}
                        className="rounded-xl border border-slate-200 px-2.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onBulkMark(selectedDate, null);
                          setConfirmClear(false);
                        }}
                        className="rounded-xl bg-red-600 px-3 py-2 text-xs font-semibold text-white hover:bg-red-700 cursor-pointer"
                      >
                        Confirm Clear
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmClear(true)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs sm:text-sm font-medium text-slate-600 hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-colors cursor-pointer"
                    >
                      <RotateCcw className="h-4 w-4" />
                      Clear
                    </button>
                  ))}
              </div>
            </div>

            {/* Filter Pills */}
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { key: "all", label: `All (${workers.length})` },
                { key: "unmarked", label: `Baaki (${summary.unmarkedCount})` },
                { key: "present", label: `Present (${summary.presentCount})` },
                { key: "absent", label: `Absent (${summary.absentCount})` },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setStatusFilter(tab.key)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                    statusFilter === tab.key
                      ? "bg-slate-800 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Worker Attendance Cards */}
          {filteredWorkers.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
              <ClipboardCheck className="mx-auto mb-2 h-6 w-6 text-slate-400" />
              <p className="text-sm text-slate-600">
                Is filter ya search ke liye koi worker nahi mila.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredWorkers.map((worker) => {
                const currentValue = dayRecord[worker.id];
                const isMarked =
                  currentValue !== undefined && currentValue !== null;
                const dailyRate = Number(worker.dailyRate || 0);
                const earnedToday = isMarked ? currentValue * dailyRate : 0;

                return (
                  <div
                    key={worker.id}
                    className={`rounded-2xl border bg-white p-4 shadow-xs transition-all ${
                      isMarked
                        ? "border-slate-200"
                        : "border-amber-200/80 bg-amber-50/15"
                    }`}
                  >
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3.5">
                      {/* Worker Info */}
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-800 text-sm font-bold text-white">
                            {getInitials(worker.name)}
                          </div>
                          <div className="min-w-0">
                            <h3 className="truncate text-sm sm:text-base font-semibold text-slate-800">
                              {worker.name}
                            </h3>
                            <p className="text-xs text-slate-500">
                              {worker.role || "Worker"} • ₹
                              {formatINR(dailyRate)}/day
                            </p>
                          </div>
                        </div>

                        {/* Day Earning / Status Pill (Visible on right for mobile & desktop) */}
                        <div className="shrink-0 text-right lg:hidden">
                          {isMarked ? (
                            <>
                              <p className="text-sm font-bold text-slate-800">
                                ₹{formatINR(earnedToday)}
                              </p>
                              <p className="text-[11px] font-medium text-slate-500">
                                {currentValue === 0
                                  ? "Absent"
                                  : `${currentValue} Haziri`}
                              </p>
                            </>
                          ) : (
                            <span className="inline-block rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                              Not Marked
                            </span>
                          )}
                        </div>
                      </div>

                      {/* 5 Attendance Option Buttons */}
                      <div className="flex items-center gap-3">
                        <div className="grid flex-1 lg:flex-initial grid-cols-5 gap-1.5 sm:gap-2 lg:min-w-[410px]">
                          {ATTENDANCE_OPTIONS.map((option) => {
                            const isSelected = currentValue === option.value;

                            return (
                              <button
                                key={option.value}
                                type="button"
                                onClick={() =>
                                  handleToggleAttendance(
                                    worker.id,
                                    option.value,
                                  )
                                }
                                className={`flex flex-col items-center justify-center rounded-xl border px-1.5 py-2 transition-all cursor-pointer active:scale-95 ${
                                  isSelected
                                    ? `${option.activeBg} shadow-xs font-bold`
                                    : `${option.color} opacity-80 hover:opacity-100 font-medium`
                                }`}
                              >
                                <span className="text-xs sm:text-sm leading-tight">
                                  {option.short}
                                </span>
                                <span className="mt-0.5 text-[10px] leading-tight opacity-90">
                                  {option.label}
                                </span>
                              </button>
                            );
                          })}
                        </div>

                        {/* Desktop Day Earning Display */}
                        <div className="hidden lg:block w-24 shrink-0 text-right">
                          {isMarked ? (
                            <>
                              <p className="text-sm font-bold text-slate-800">
                                ₹{formatINR(earnedToday)}
                              </p>
                              <p className="text-[11px] font-medium text-slate-500">
                                {currentValue === 0
                                  ? "Absent"
                                  : `${currentValue} Haziri`}
                              </p>
                            </>
                          ) : (
                            <span className="inline-block rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                              Not Marked
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
