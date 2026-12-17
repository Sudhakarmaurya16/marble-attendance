import { useMemo, useState } from "react";
import {
  Wallet,
  PlusCircle,
  Trash2,
  IndianRupee,
  Calendar,
  Users,
  UserPlus,
  ChevronLeft,
  ChevronRight,
  Receipt,
} from "lucide-react";
import { getTodayDate, formatDisplayDate, MONTHS } from "../utils/dateHelpers";

const ENTRY_TYPES = ["Kharchi", "Advance", "Udhar"];

function generateId() {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }
  return `adv_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function formatINR(value) {
  return Number(value || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  });
}

export default function AdvancesManager({
  workers,
  advances,
  onAddAdvance,
  onDeleteAdvance,
  onAddWorker,
}) {
  const now = new Date();
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());

  // Form states
  const [workerId, setWorkerId] = useState("");
  const [date, setDate] = useState(() => getTodayDate());
  const [amount, setAmount] = useState("");
  const [type, setType] = useState("Kharchi");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");

  // List filter & delete confirmation
  const [filterWorkerId, setFilterWorkerId] = useState("all");
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const workerMap = useMemo(() => {
    const map = {};
    workers.forEach((w) => {
      map[w.id] = w;
    });
    return map;
  }, [workers]);

  const monthPrefix = `${selectedYear}-${String(selectedMonth).padStart(2, "0")}`;

  const shiftMonth = (delta) => {
    let nextMonth = selectedMonth + delta;
    let nextYear = selectedYear;
    if (nextMonth < 1) {
      nextMonth = 12;
      nextYear -= 1;
    } else if (nextMonth > 12) {
      nextMonth = 1;
      nextYear += 1;
    }
    setSelectedMonth(nextMonth);
    setSelectedYear(nextYear);
  };

  // Is mahine ki sabhi entries (latest date upar)
  const monthEntries = useMemo(() => {
    return advances
      .filter((entry) => entry.date && entry.date.startsWith(monthPrefix))
      .sort((a, b) => {
        if (b.date !== a.date) return b.date.localeCompare(a.date);
        return (b.createdAt || 0) - (a.createdAt || 0);
      });
  }, [advances, monthPrefix]);

  const filteredEntries = useMemo(() => {
    if (filterWorkerId === "all") return monthEntries;
    return monthEntries.filter((entry) => entry.workerId === filterWorkerId);
  }, [monthEntries, filterWorkerId]);

  // Monthly KPI Summary
  const summary = useMemo(() => {
    let totalAmount = 0;
    const workerIds = new Set();

    monthEntries.forEach((entry) => {
      totalAmount += Number(entry.amount || 0);
      workerIds.add(entry.workerId);
    });

    return {
      totalAmount,
      entryCount: monthEntries.length,
      workersCount: workerIds.size,
    };
  }, [monthEntries]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const parsedAmount = Number(amount);

    if (!workerId) {
      setError("Pehle worker select karein.");
      return;
    }
    if (!date) {
      setError("Date select karein.");
      return;
    }
    if (!amount || Number.isNaN(parsedAmount) || parsedAmount <= 0) {
      setError("Sahi amount dalein (₹0 se zyada).");
      return;
    }

    onAddAdvance({
      id: generateId(),
      workerId,
      date,
      amount: parsedAmount,
      type,
      note: note.trim(),
      createdAt: Date.now(),
    });

    // Jis mahine ki entry add hui, usi mahine par view switch kar dein
    const [y, m] = date.split("-").map(Number);
    if (y && m) {
      setSelectedYear(y);
      setSelectedMonth(m);
    }

    setAmount("");
    setNote("");
    setError("");
  };

  if (workers.length === 0) {
    return (
      <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-white p-10 text-center">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
          <Users className="h-6 w-6" />
        </div>
        <h3 className="text-base font-semibold text-slate-800">
          Kharchi / Advance add karne ke liye pehle worker jodein
        </h3>
        <p className="mt-1 text-sm text-slate-500">
          Workers add hone ke baad aap unka advance aur hafta kharchi yahan
          record kar sakte hain.
        </p>
        <button
          type="button"
          onClick={onAddWorker}
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 cursor-pointer"
        >
          <UserPlus className="h-4 w-4" />
          Pehla Worker Jodein
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Add Advance / Kharchi Form Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs">
        <div className="flex items-center gap-2.5 mb-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
            <Wallet className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-800">
              Advance / Kharchi Entry
            </h2>
            <p className="text-xs text-slate-500">
              Diya gaya paisa Monthly Report me Total Kamai se apne aap kat
              jayega
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {/* Worker Select */}
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Worker <span className="text-red-500">*</span>
              </label>
              <select
                value={workerId}
                onChange={(e) => {
                  setWorkerId(e.target.value);
                  setError("");
                }}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                <option value="">-- Worker Select Karein --</option>
                {workers.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name} ({w.role || "Worker"})
                  </option>
                ))}
              </select>
            </div>

            {/* Amount */}
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Amount (₹) <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-500">
                  ₹
                </span>
                <input
                  type="number"
                  inputMode="numeric"
                  min="1"
                  step="any"
                  value={amount}
                  onChange={(e) => {
                    setAmount(e.target.value);
                    setError("");
                  }}
                  placeholder="e.g. 500"
                  className="w-full rounded-xl border border-slate-300 pl-7 pr-3 py-2.5 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>

            {/* Date */}
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Date <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Calendar className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 py-2.5 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>

            {/* Type */}
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Type
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {ENTRY_TYPES.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setType(t)}
                    className={`rounded-xl border py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                      type === t
                        ? "bg-slate-900 text-white border-slate-900"
                        : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Note + Submit Button */}
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Note (Optional) — jaise: Hafta kharchi, UPI bheja, Room rent..."
              className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-amber-600 transition-colors cursor-pointer shrink-0"
            >
              <PlusCircle className="h-4 w-4" />
              Save Entry
            </button>
          </div>

          {error && <p className="text-xs font-medium text-red-600">{error}</p>}
        </form>
      </div>

      {/* Monthly History Header & KPIs */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* Month Navigation */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => shiftMonth(-1)}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 cursor-pointer"
              aria-label="Previous month"
            >
              <ChevronLeft className="h-4.5 w-4.5" />
            </button>
            <span className="min-w-[140px] text-center text-sm sm:text-base font-bold text-slate-800">
              {MONTHS[selectedMonth - 1]} {selectedYear}
            </span>
            <button
              type="button"
              onClick={() => shiftMonth(1)}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 cursor-pointer"
              aria-label="Next month"
            >
              <ChevronRight className="h-4.5 w-4.5" />
            </button>
          </div>

          {/* Filter by Worker */}
          <select
            value={filterWorkerId}
            onChange={(e) => setFilterWorkerId(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs sm:text-sm font-medium text-slate-700 outline-none focus:border-blue-500 focus:bg-white"
          >
            <option value="all">
              Sabhi Workers ({monthEntries.length} entries)
            </option>
            {workers.map((w) => (
              <option key={w.id} value={w.id}>
                {w.name}
              </option>
            ))}
          </select>
        </div>

        {/* Summary Strip */}
        <div className="mt-4 grid grid-cols-3 gap-2.5 pt-4 border-t border-slate-100">
          <div className="rounded-xl bg-red-50/70 border border-red-100 p-3">
            <p className="text-[11px] sm:text-xs font-medium text-red-700">
              Total Diya Gaya
            </p>
            <p className="mt-0.5 flex items-center text-base sm:text-xl font-bold text-red-900">
              <IndianRupee className="h-4 w-4" />
              {formatINR(summary.totalAmount)}
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3">
            <p className="text-[11px] sm:text-xs font-medium text-slate-600">
              Total Entries
            </p>
            <p className="mt-0.5 text-base sm:text-xl font-bold text-slate-900">
              {summary.entryCount}
            </p>
          </div>
          <div className="rounded-xl bg-amber-50/70 border border-amber-100 p-3">
            <p className="text-[11px] sm:text-xs font-medium text-amber-800">
              Workers
            </p>
            <p className="mt-0.5 text-base sm:text-xl font-bold text-amber-950">
              {summary.workersCount}
            </p>
          </div>
        </div>
      </div>

      {/* Entries List */}
      {filteredEntries.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
          <Receipt className="mx-auto mb-2 h-6 w-6 text-slate-400" />
          <p className="text-sm text-slate-600">
            {MONTHS[selectedMonth - 1]} {selectedYear} me koi Advance / Kharchi
            entry nahi hai.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filteredEntries.map((entry) => {
            const worker = workerMap[entry.workerId];
            const isConfirming = confirmDeleteId === entry.id;

            return (
              <div
                key={entry.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm sm:text-base font-bold text-slate-800">
                      {worker ? worker.name : "Removed Worker"}
                    </h3>
                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                      {entry.type || "Kharchi"}
                    </span>
                    <span className="text-xs text-slate-500">
                      {formatDisplayDate(entry.date)}
                    </span>
                  </div>
                  {entry.note && (
                    <p className="mt-1 text-xs text-slate-600">{entry.note}</p>
                  )}
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                  <span className="text-base font-bold text-red-600">
                    - ₹{formatINR(entry.amount)}
                  </span>

                  {isConfirming ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
                      >
                        Nahi
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteAdvance(entry.id);
                          setConfirmDeleteId(null);
                        }}
                        className="rounded-lg bg-red-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-red-700 cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(entry.id)}
                      className="rounded-lg border border-slate-200 p-1.5 text-slate-400 hover:border-red-200 hover:bg-red-50 hover:text-red-600 transition-colors cursor-pointer"
                      aria-label="Delete entry"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
