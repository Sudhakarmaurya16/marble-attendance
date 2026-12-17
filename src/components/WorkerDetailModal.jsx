import { useEffect, useState } from "react";
import { X, Copy, Check, CalendarDays, Wallet } from "lucide-react";
import {
  ATTENDANCE_OPTIONS,
  MONTHS,
  formatDisplayDate,
} from "../utils/dateHelpers";

function formatINR(value) {
  return Number(value || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  });
}

function formatHaziri(value) {
  return Number(Number(value || 0).toFixed(2));
}

function getDayMeta(dateStr) {
  const [year, month, day] = dateStr.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return {
    dayNum: String(day).padStart(2, "0"),
    weekday: date.toLocaleDateString("en-IN", { weekday: "short" }),
  };
}

export default function WorkerDetailModal({
  isOpen,
  onClose,
  reportRow,
  month,
  year,
  monthDates,
  attendance,
}) {
  const [activeView, setActiveView] = useState("attendance"); // 'attendance' | 'advances'
  const [showOnlyMarked, setShowOnlyMarked] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setActiveView("attendance");
    setShowOnlyMarked(false);
    setCopied(false);

    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !reportRow) return null;

  const { worker, advanceEntries = [] } = reportRow;
  const monthName = MONTHS[month - 1];
  const dailyRate = Number(worker.dailyRate || 0);
  const isNegative = reportRow.netPayable < 0;

  const dayRows = monthDates.map((dateStr) => {
    const val = attendance[dateStr]?.[worker.id];
    const isMarked = val !== undefined && val !== null;
    const option = isMarked
      ? ATTENDANCE_OPTIONS.find((opt) => opt.value === val)
      : null;

    return {
      dateStr,
      ...getDayMeta(dateStr),
      value: val,
      isMarked,
      option,
      earned: isMarked ? val * dailyRate : 0,
    };
  });

  const visibleDays = showOnlyMarked
    ? dayRows.filter((d) => d.isMarked)
    : dayRows;

  const handleCopySummary = async () => {
    const netLabel = isNegative
      ? `Extra Udhar Baaki: Rs.${formatINR(Math.abs(reportRow.netPayable))}`
      : `Net Payable (Baaki): Rs.${formatINR(reportRow.netPayable)}`;

    const summaryText = [
      `*Marble Polish Hisab - ${monthName} ${year}*`,
      `Worker: ${worker.name} (${worker.role || "Worker"})`,
      `Daily Rate: Rs.${formatINR(dailyRate)}`,
      `------------------------`,
      `Half (0.5): ${reportRow.halfDays}`,
      `Single (1): ${reportRow.singleDays}`,
      `Dedhi (1.5): ${reportRow.dedhiDays}`,
      `Double (2): ${reportRow.doubleDays}`,
      `Absent: ${reportRow.absentDays}`,
      `------------------------`,
      `Total Haziri: ${reportRow.totalHaziri}`,
      `Total Kamai: Rs.${formatINR(reportRow.totalPayout)}`,
      `Advance / Kharchi (-): Rs.${formatINR(reportRow.totalAdvance)}`,
      `*${netLabel}*`,
    ].join("\n");

    try {
      await navigator.clipboard.writeText(summaryText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = summaryText;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-3 sm:p-4 backdrop-blur-[2px] print:hidden"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 bg-slate-50 px-5 py-4">
          <div className="min-w-0">
            <h3 className="truncate text-lg font-bold text-slate-800">
              {worker.name}
            </h3>
            <p className="text-xs sm:text-sm text-slate-500">
              {worker.role || "Worker"} • ₹{formatINR(dailyRate)}/day •{" "}
              <span className="font-semibold text-slate-700">
                {monthName} {year}
              </span>
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleCopySummary}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                copied
                  ? "bg-emerald-600 text-white"
                  : "bg-blue-50 text-blue-700 hover:bg-blue-100"
              }`}
            >
              {copied ? (
                <Check className="h-3.5 w-3.5" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              {copied ? "Copied!" : "Copy Hisab"}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200/70 hover:text-slate-600 cursor-pointer"
              aria-label="Close details"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Financial Summary Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 border-b border-slate-100 bg-white px-5 py-3.5">
          <div className="rounded-xl bg-blue-50/70 p-2.5 border border-blue-100">
            <p className="text-[11px] font-medium text-blue-700">
              Total Haziri
            </p>
            <p className="text-base font-bold text-blue-900">
              {formatHaziri(reportRow.totalHaziri)}
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 p-2.5 border border-slate-200/80">
            <p className="text-[11px] font-medium text-slate-600">
              Total Kamai
            </p>
            <p className="text-base font-bold text-slate-900">
              ₹{formatINR(reportRow.totalPayout)}
            </p>
          </div>

          <div className="rounded-xl bg-red-50/70 p-2.5 border border-red-100">
            <p className="text-[11px] font-medium text-red-700">
              Advance / Kharchi
            </p>
            <p className="text-base font-bold text-red-700">
              - ₹{formatINR(reportRow.totalAdvance)}
            </p>
          </div>

          <div
            className={`rounded-xl p-2.5 border ${
              isNegative
                ? "bg-red-100/70 border-red-200"
                : "bg-emerald-50/80 border-emerald-200"
            }`}
          >
            <p
              className={`text-[11px] font-medium ${
                isNegative ? "text-red-800" : "text-emerald-700"
              }`}
            >
              {isNegative ? "Udhar Baaki" : "Net Payable"}
            </p>
            <p
              className={`text-base font-bold ${
                isNegative ? "text-red-800" : "text-emerald-900"
              }`}
            >
              {isNegative ? "-" : ""}₹
              {formatINR(Math.abs(reportRow.netPayable))}
            </p>
          </div>
        </div>

        {/* View Switcher Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-2.5 bg-slate-50/70 border-b border-slate-100">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setActiveView("attendance")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                activeView === "attendance"
                  ? "bg-slate-800 text-white"
                  : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
              }`}
            >
              <CalendarDays className="h-3.5 w-3.5" />
              Haziri ({reportRow.workingDays}d)
            </button>
            <button
              type="button"
              onClick={() => setActiveView("advances")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                activeView === "advances"
                  ? "bg-amber-500 text-slate-950"
                  : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
              }`}
            >
              <Wallet className="h-3.5 w-3.5" />
              Kharchi / Advance ({advanceEntries.length})
            </button>
          </div>

          {activeView === "attendance" && (
            <button
              type="button"
              onClick={() => setShowOnlyMarked((prev) => !prev)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                showOnlyMarked
                  ? "bg-blue-600 text-white"
                  : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
              }`}
            >
              {showOnlyMarked ? "Sirf Marked Days" : "All Month Days"}
            </button>
          )}
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          {activeView === "attendance" ? (
            visibleDays.length === 0 ? (
              <div className="py-10 text-center text-sm text-slate-500">
                Is mahine me is worker ki koi attendance mark nahi hui hai.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {visibleDays.map((day) => (
                  <div
                    key={day.dateStr}
                    className={`flex items-center justify-between rounded-xl border px-3 py-2.5 ${
                      day.isMarked
                        ? "border-slate-200 bg-white"
                        : "border-slate-100 bg-slate-50/60 opacity-75"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-9 w-9 flex-col items-center justify-center rounded-lg bg-slate-100 text-slate-700">
                        <span className="text-xs font-bold leading-none">
                          {day.dayNum}
                        </span>
                        <span className="mt-0.5 text-[10px] leading-none text-slate-500">
                          {day.weekday}
                        </span>
                      </div>

                      {day.option ? (
                        <span
                          className={`rounded-lg border px-2 py-0.5 text-xs font-semibold ${day.option.color}`}
                        >
                          {day.option.label} ({day.option.short})
                        </span>
                      ) : (
                        <span className="text-xs text-slate-400">
                          Not Marked
                        </span>
                      )}
                    </div>

                    <span
                      className={`text-xs font-bold ${
                        day.earned > 0 ? "text-slate-800" : "text-slate-400"
                      }`}
                    >
                      {day.isMarked ? `₹${formatINR(day.earned)}` : "—"}
                    </span>
                  </div>
                ))}
              </div>
            )
          ) : advanceEntries.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-500">
              Is mahine me is worker ne koi Advance / Kharchi nahi li hai.
            </div>
          ) : (
            <div className="space-y-2">
              {advanceEntries.map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-3.5 py-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                        {entry.type || "Kharchi"}
                      </span>
                      <span className="text-xs font-medium text-slate-600">
                        {formatDisplayDate(entry.date)}
                      </span>
                    </div>
                    {entry.note && (
                      <p className="mt-1 text-xs text-slate-500">
                        {entry.note}
                      </p>
                    )}
                  </div>
                  <span className="text-sm font-bold text-red-600">
                    - ₹{formatINR(entry.amount)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
