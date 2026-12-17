import { useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Printer,
  Search,
  Eye,
  Users,
  IndianRupee,
  FileSpreadsheet,
  UserPlus,
  X,
} from "lucide-react";
import { getMonthDates, MONTHS } from "../utils/dateHelpers";
import WorkerDetailModal from "./WorkerDetailModal";

function formatINR(value) {
  return Number(value || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  });
}

function formatHaziri(value) {
  return Number(Number(value || 0).toFixed(2));
}

function escapeCSV(val) {
  const str = String(val ?? "");
  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export default function MonthlyReport({
  workers,
  attendance,
  advances = [],
  onAddWorker,
}) {
  const now = new Date();
  const currentMonth = now.getMonth() + 1;
  const currentYear = now.getFullYear();

  const [selectedMonth, setSelectedMonth] = useState(currentMonth);
  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeWorkerId, setActiveWorkerId] = useState(null);

  const isCurrentMonth =
    selectedMonth === currentMonth && selectedYear === currentYear;

  const monthPrefix = `${selectedYear}-${String(selectedMonth).padStart(2, "0")}`;

  const yearOptions = useMemo(() => {
    const yearsSet = new Set([
      currentYear - 2,
      currentYear - 1,
      currentYear,
      currentYear + 1,
      selectedYear,
    ]);

    Object.keys(attendance).forEach((dateStr) => {
      const y = Number(dateStr.slice(0, 4));
      if (!Number.isNaN(y) && y > 2000) yearsSet.add(y);
    });

    advances.forEach((a) => {
      const y = Number(String(a.date || "").slice(0, 4));
      if (!Number.isNaN(y) && y > 2000) yearsSet.add(y);
    });

    return Array.from(yearsSet).sort((a, b) => b - a);
  }, [attendance, advances, currentYear, selectedYear]);

  const monthDates = useMemo(
    () => getMonthDates(selectedYear, selectedMonth),
    [selectedYear, selectedMonth],
  );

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

  // Monthly Worker-wise Calculation (Attendance + Advances)
  const reportRows = useMemo(() => {
    // Is mahine ke advances worker ke hisab se group karein
    const advancesByWorker = {};
    advances.forEach((entry) => {
      if (!entry.date || !entry.date.startsWith(monthPrefix)) return;
      if (!advancesByWorker[entry.workerId]) {
        advancesByWorker[entry.workerId] = [];
      }
      advancesByWorker[entry.workerId].push(entry);
    });

    return workers.map((worker) => {
      let absentDays = 0;
      let halfDays = 0;
      let singleDays = 0;
      let dedhiDays = 0;
      let doubleDays = 0;
      let workingDays = 0;
      let totalHaziri = 0;

      monthDates.forEach((dateStr) => {
        const val = attendance[dateStr]?.[worker.id];
        if (val === undefined || val === null) return;

        if (val === 0) {
          absentDays += 1;
        } else {
          workingDays += 1;
          totalHaziri += val;

          if (val === 0.5) halfDays += 1;
          else if (val === 1) singleDays += 1;
          else if (val === 1.5) dedhiDays += 1;
          else if (val === 2) doubleDays += 1;
        }
      });

      const cleanHaziri = formatHaziri(totalHaziri);
      const totalPayout = cleanHaziri * Number(worker.dailyRate || 0);

      const workerAdvances = (advancesByWorker[worker.id] || []).sort((a, b) =>
        b.date.localeCompare(a.date),
      );
      const totalAdvance = workerAdvances.reduce(
        (sum, entry) => sum + Number(entry.amount || 0),
        0,
      );
      const netPayable = totalPayout - totalAdvance;

      return {
        worker,
        absentDays,
        halfDays,
        singleDays,
        dedhiDays,
        doubleDays,
        workingDays,
        totalHaziri: cleanHaziri,
        totalPayout,
        totalAdvance,
        netPayable,
        advanceEntries: workerAdvances,
      };
    });
  }, [workers, attendance, advances, monthDates, monthPrefix]);

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return reportRows;
    return reportRows.filter(
      (row) =>
        row.worker.name.toLowerCase().includes(q) ||
        (row.worker.role || "").toLowerCase().includes(q),
    );
  }, [reportRows, searchQuery]);

  // Overall Totals
  const totals = useMemo(() => {
    return reportRows.reduce(
      (acc, row) => {
        if (row.workingDays > 0) acc.activeWorkers += 1;
        acc.absentDays += row.absentDays;
        acc.halfDays += row.halfDays;
        acc.singleDays += row.singleDays;
        acc.dedhiDays += row.dedhiDays;
        acc.doubleDays += row.doubleDays;
        acc.totalHaziri = formatHaziri(acc.totalHaziri + row.totalHaziri);
        acc.totalPayout += row.totalPayout;
        acc.totalAdvance += row.totalAdvance;
        acc.netPayable += row.netPayable;
        return acc;
      },
      {
        activeWorkers: 0,
        absentDays: 0,
        halfDays: 0,
        singleDays: 0,
        dedhiDays: 0,
        doubleDays: 0,
        totalHaziri: 0,
        totalPayout: 0,
        totalAdvance: 0,
        netPayable: 0,
      },
    );
  }, [reportRows]);

  const activeWorkerRow = useMemo(
    () => reportRows.find((r) => r.worker.id === activeWorkerId) || null,
    [reportRows, activeWorkerId],
  );

  // CSV Export (Gross Payout + Advance + Net Payable)
  const handleExportCSV = () => {
    const headers = [
      "Worker Name",
      "Role",
      "Phone",
      "Daily Rate (INR)",
      "Absent (0)",
      "Half (0.5)",
      "Single (1)",
      "Dedhi (1.5)",
      "Double (2)",
      "Total Haziri",
      "Total Kamai (INR)",
      "Advance / Kharchi (INR)",
      "Net Payable (INR)",
    ];

    const rows = reportRows.map((r) => [
      r.worker.name,
      r.worker.role || "Worker",
      r.worker.phone || "",
      r.worker.dailyRate,
      r.absentDays,
      r.halfDays,
      r.singleDays,
      r.dedhiDays,
      r.doubleDays,
      r.totalHaziri,
      Number(r.totalPayout.toFixed(2)),
      Number(r.totalAdvance.toFixed(2)),
      Number(r.netPayable.toFixed(2)),
    ]);

    rows.push([
      "GRAND TOTAL",
      "",
      "",
      "",
      totals.absentDays,
      totals.halfDays,
      totals.singleDays,
      totals.dedhiDays,
      totals.doubleDays,
      totals.totalHaziri,
      Number(totals.totalPayout.toFixed(2)),
      Number(totals.totalAdvance.toFixed(2)),
      Number(totals.netPayable.toFixed(2)),
    ]);

    const csvContent =
      "\uFEFF" +
      [headers, ...rows].map((row) => row.map(escapeCSV).join(",")).join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const monthStr = String(selectedMonth).padStart(2, "0");

    link.href = url;
    link.download = `marble-monthly-report-${selectedYear}-${monthStr}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const monthLabel = `${MONTHS[selectedMonth - 1]} ${selectedYear}`;

  return (
    <div className="space-y-5">
      {/* Print-Only Header */}
      <div className="hidden print:block border-b border-slate-300 pb-3 mb-4">
        <h1 className="text-xl font-bold text-slate-900">
          Marble Polish Monthly Attendance & Net Payout Report
        </h1>
        <p className="text-sm text-slate-600">
          Month: {monthLabel} • Total Haziri: {totals.totalHaziri} • Total
          Kamai: ₹{formatINR(totals.totalPayout)} • Advance: ₹
          {formatINR(totals.totalAdvance)} • Net Payable: ₹
          {formatINR(totals.netPayable)}
        </p>
      </div>

      {/* Month Picker & KPI Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs print:hidden">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => shiftMonth(-1)}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 cursor-pointer"
              aria-label="Previous month"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(Number(e.target.value))}
              className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-semibold text-slate-800 outline-none focus:border-blue-500 focus:bg-white cursor-pointer"
            >
              {MONTHS.map((name, idx) => (
                <option key={name} value={idx + 1}>
                  {name}
                </option>
              ))}
            </select>

            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-semibold text-slate-800 outline-none focus:border-blue-500 focus:bg-white cursor-pointer"
            >
              {yearOptions.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => shiftMonth(1)}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 cursor-pointer"
              aria-label="Next month"
            >
              <ChevronRight className="h-5 w-5" />
            </button>

            {!isCurrentMonth && (
              <button
                type="button"
                onClick={() => {
                  setSelectedMonth(currentMonth);
                  setSelectedYear(currentYear);
                }}
                className="rounded-xl bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100 cursor-pointer"
              >
                This Month
              </button>
            )}
          </div>

          {workers.length > 0 && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleExportCSV}
                className="inline-flex flex-1 sm:flex-initial items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-emerald-700 transition-colors cursor-pointer"
              >
                <Download className="h-4 w-4" />
                Export CSV
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex flex-1 sm:flex-initial items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <Printer className="h-4 w-4" />
                Print
              </button>
            </div>
          )}
        </div>

        {/* 4 Financial KPI Cards */}
        <div className="mt-4 grid grid-cols-2 lg:grid-cols-4 gap-3 pt-4 border-t border-slate-100">
          <div className="rounded-xl bg-blue-50/70 border border-blue-100 p-3">
            <p className="text-xs font-medium text-blue-700">Total Haziri</p>
            <p className="mt-1 text-xl font-bold text-blue-900">
              {totals.totalHaziri}
              <span className="text-xs font-medium text-blue-600">
                {" "}
                ({totals.activeWorkers}/{workers.length} active)
              </span>
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3">
            <p className="text-xs font-medium text-slate-600">
              Total Kamai (Gross)
            </p>
            <p className="mt-1 flex items-center text-xl font-bold text-slate-900">
              <IndianRupee className="h-4.5 w-4.5" />
              {formatINR(totals.totalPayout)}
            </p>
          </div>

          <div className="rounded-xl bg-red-50/70 border border-red-100 p-3">
            <p className="text-xs font-medium text-red-700">
              Advance / Kharchi (-)
            </p>
            <p className="mt-1 flex items-center text-xl font-bold text-red-700">
              <IndianRupee className="h-4.5 w-4.5" />
              {formatINR(totals.totalAdvance)}
            </p>
          </div>

          <div className="rounded-xl bg-emerald-50/80 border border-emerald-200 p-3">
            <p className="text-xs font-medium text-emerald-800">
              Net Payable (Baaki)
            </p>
            <p
              className={`mt-1 flex items-center text-xl font-bold ${
                totals.netPayable < 0 ? "text-red-700" : "text-emerald-900"
              }`}
            >
              {totals.netPayable < 0 ? "-" : ""}
              <IndianRupee className="h-4.5 w-4.5" />
              {formatINR(Math.abs(totals.netPayable))}
            </p>
          </div>
        </div>
      </div>

      {/* Empty State */}
      {workers.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-white p-10 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
            <Users className="h-6 w-6" />
          </div>
          <h3 className="text-base font-semibold text-slate-800">
            Monthly report ke liye pehle worker add karein
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Workers ki daily attendance aur kharchi enter karne ke baad yahan
            pura monthly net hisab dikhega.
          </p>
          <button
            type="button"
            onClick={onAddWorker}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 cursor-pointer"
          >
            <UserPlus className="h-4 w-4" />
            Add Worker
          </button>
        </div>
      ) : (
        <>
          {/* Search Bar */}
          <div className="relative print:hidden">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`${monthLabel} report me worker search karein...`}
              className="w-full rounded-xl border border-slate-200 bg-white pl-10 pr-10 py-2.5 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 shadow-xs"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {filteredRows.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
              <FileSpreadsheet className="mx-auto mb-2 h-6 w-6 text-slate-400" />
              <p className="text-sm text-slate-600">
                "<span className="font-semibold">{searchQuery}</span>" ke liye
                koi record nahi mila.
              </p>
            </div>
          ) : (
            <>
              {/* Desktop & Print Full Table */}
              <div className="hidden md:block print:block overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                        <th className="py-3.5 px-4">Worker</th>
                        <th className="py-3.5 px-2.5 text-right">Rate</th>
                        <th className="py-3.5 px-2 text-center text-amber-700">
                          0.5
                        </th>
                        <th className="py-3.5 px-2 text-center text-emerald-700">
                          1
                        </th>
                        <th className="py-3.5 px-2 text-center text-blue-700">
                          1.5
                        </th>
                        <th className="py-3.5 px-2 text-center text-purple-700">
                          2
                        </th>
                        <th className="py-3.5 px-2.5 text-right">Haziri</th>
                        <th className="py-3.5 px-3 text-right">Total Kamai</th>
                        <th className="py-3.5 px-3 text-right text-red-700">
                          Advance (-)
                        </th>
                        <th className="py-3.5 px-4 text-right text-emerald-800">
                          Net Payable
                        </th>
                        <th className="py-3.5 px-3 text-center print:hidden">
                          Details
                        </th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100 text-sm">
                      {filteredRows.map((row) => {
                        const isNeg = row.netPayable < 0;
                        return (
                          <tr
                            key={row.worker.id}
                            className="hover:bg-slate-50/80 transition-colors"
                          >
                            <td className="py-3 px-4">
                              <p className="font-semibold text-slate-800">
                                {row.worker.name}
                              </p>
                              <p className="text-xs text-slate-500">
                                {row.worker.role || "Worker"}
                                {row.absentDays > 0
                                  ? ` • ${row.absentDays}A`
                                  : ""}
                              </p>
                            </td>
                            <td className="py-3 px-2.5 text-right text-slate-600 font-medium">
                              ₹{formatINR(row.worker.dailyRate)}
                            </td>
                            <td className="py-3 px-2 text-center font-medium text-amber-700">
                              {row.halfDays || "—"}
                            </td>
                            <td className="py-3 px-2 text-center font-medium text-emerald-700">
                              {row.singleDays || "—"}
                            </td>
                            <td className="py-3 px-2 text-center font-semibold text-blue-700">
                              {row.dedhiDays || "—"}
                            </td>
                            <td className="py-3 px-2 text-center font-semibold text-purple-700">
                              {row.doubleDays || "—"}
                            </td>
                            <td className="py-3 px-2.5 text-right font-bold text-slate-900">
                              {row.totalHaziri}
                            </td>
                            <td className="py-3 px-3 text-right font-semibold text-slate-700">
                              ₹{formatINR(row.totalPayout)}
                            </td>
                            <td className="py-3 px-3 text-right font-semibold text-red-600">
                              {row.totalAdvance > 0
                                ? `-₹${formatINR(row.totalAdvance)}`
                                : "—"}
                            </td>
                            <td className="py-3 px-4 text-right">
                              <span
                                className={`font-bold ${
                                  isNeg ? "text-red-700" : "text-emerald-700"
                                }`}
                              >
                                {isNeg ? "-" : ""}₹
                                {formatINR(Math.abs(row.netPayable))}
                              </span>
                              {isNeg && (
                                <span className="block text-[10px] font-semibold text-red-600">
                                  Udhar Baaki
                                </span>
                              )}
                            </td>
                            <td className="py-3 px-3 text-center print:hidden">
                              <button
                                type="button"
                                onClick={() => setActiveWorkerId(row.worker.id)}
                                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-blue-50 hover:text-blue-700 hover:border-blue-200 cursor-pointer"
                              >
                                <Eye className="h-3.5 w-3.5" />
                                View
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>

                    {!searchQuery.trim() && (
                      <tfoot>
                        <tr className="border-t-2 border-slate-200 bg-slate-50 font-bold text-sm text-slate-900">
                          <td className="py-3.5 px-4" colSpan={2}>
                            Grand Total ({reportRows.length})
                          </td>
                          <td className="py-3.5 px-2 text-center text-amber-700">
                            {totals.halfDays}
                          </td>
                          <td className="py-3.5 px-2 text-center text-emerald-700">
                            {totals.singleDays}
                          </td>
                          <td className="py-3.5 px-2 text-center text-blue-700">
                            {totals.dedhiDays}
                          </td>
                          <td className="py-3.5 px-2 text-center text-purple-700">
                            {totals.doubleDays}
                          </td>
                          <td className="py-3.5 px-2.5 text-right">
                            {totals.totalHaziri}
                          </td>
                          <td className="py-3.5 px-3 text-right">
                            ₹{formatINR(totals.totalPayout)}
                          </td>
                          <td className="py-3.5 px-3 text-right text-red-700">
                            -₹{formatINR(totals.totalAdvance)}
                          </td>
                          <td
                            className={`py-3.5 px-4 text-right ${
                              totals.netPayable < 0
                                ? "text-red-700"
                                : "text-emerald-800"
                            }`}
                          >
                            {totals.netPayable < 0 ? "-" : ""}₹
                            {formatINR(Math.abs(totals.netPayable))}
                          </td>
                          <td className="print:hidden" />
                        </tr>
                      </tfoot>
                    )}
                  </table>
                </div>
              </div>

              {/* Mobile Cards View */}
              <div className="space-y-3 md:hidden print:hidden">
                {filteredRows.map((row) => {
                  const isNeg = row.netPayable < 0;
                  return (
                    <div
                      key={row.worker.id}
                      className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="text-base font-bold text-slate-800">
                            {row.worker.name}
                          </h3>
                          <p className="text-xs text-slate-500">
                            {row.worker.role || "Worker"} • ₹
                            {formatINR(row.worker.dailyRate)}/day
                          </p>
                        </div>
                        <div className="text-right">
                          <p
                            className={`text-base font-bold ${
                              isNeg ? "text-red-700" : "text-emerald-700"
                            }`}
                          >
                            {isNeg ? "-" : ""}₹
                            {formatINR(Math.abs(row.netPayable))}
                          </p>
                          <p
                            className={`text-[11px] font-semibold ${
                              isNeg ? "text-red-600" : "text-emerald-600"
                            }`}
                          >
                            {isNeg ? "Udhar Baaki" : "Net Payable"}
                          </p>
                        </div>
                      </div>

                      {/* Kamai vs Advance Breakdown */}
                      <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-2.5 text-center border border-slate-100">
                        <div>
                          <p className="text-[10px] font-medium text-blue-700">
                            Haziri
                          </p>
                          <p className="text-xs font-bold text-slate-800">
                            {row.totalHaziri}
                          </p>
                        </div>
                        <div className="border-x border-slate-200">
                          <p className="text-[10px] font-medium text-slate-500">
                            Total Kamai
                          </p>
                          <p className="text-xs font-bold text-slate-800">
                            ₹{formatINR(row.totalPayout)}
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] font-medium text-red-600">
                            Advance (-)
                          </p>
                          <p className="text-xs font-bold text-red-600">
                            ₹{formatINR(row.totalAdvance)}
                          </p>
                        </div>
                      </div>

                      {/* 5 Attendance Counts */}
                      <div className="mt-2 grid grid-cols-5 gap-1.5 rounded-xl bg-slate-50/70 p-2 text-center border border-slate-100">
                        <div>
                          <p className="text-[10px] font-medium text-red-700">
                            A
                          </p>
                          <p className="text-xs font-bold text-slate-700">
                            {row.absentDays}
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] font-medium text-amber-700">
                            0.5
                          </p>
                          <p className="text-xs font-bold text-slate-700">
                            {row.halfDays}
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] font-medium text-emerald-700">
                            1
                          </p>
                          <p className="text-xs font-bold text-slate-700">
                            {row.singleDays}
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] font-medium text-blue-700">
                            1.5
                          </p>
                          <p className="text-xs font-bold text-slate-700">
                            {row.dedhiDays}
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] font-medium text-purple-700">
                            2
                          </p>
                          <p className="text-xs font-bold text-slate-700">
                            {row.doubleDays}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setActiveWorkerId(row.worker.id)}
                        className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Details & Copy Hisab
                      </button>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </>
      )}

      {/* Day-wise & Advance Detail Modal */}
      <WorkerDetailModal
        isOpen={Boolean(activeWorkerRow)}
        onClose={() => setActiveWorkerId(null)}
        reportRow={activeWorkerRow}
        month={selectedMonth}
        year={selectedYear}
        monthDates={monthDates}
        attendance={attendance}
      />
    </div>
  );
}
