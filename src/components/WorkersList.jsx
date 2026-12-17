import { useMemo, useState } from "react";
import {
  UserPlus,
  Search,
  Phone,
  Pencil,
  Trash2,
  Users,
  IndianRupee,
  X,
} from "lucide-react";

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

export default function WorkersList({ workers, onAdd, onEdit, onDelete }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const filteredWorkers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return workers;
    return workers.filter(
      (w) =>
        w.name.toLowerCase().includes(q) ||
        (w.role || "").toLowerCase().includes(q) ||
        (w.phone || "").includes(q),
    );
  }, [workers, searchQuery]);

  const avgRate = useMemo(() => {
    if (workers.length === 0) return 0;
    const total = workers.reduce((sum, w) => sum + Number(w.dailyRate || 0), 0);
    return Math.round(total / workers.length);
  }, [workers]);

  return (
    <div className="space-y-5">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-2xl bg-white p-4 sm:p-5 border border-slate-200 shadow-xs">
        <div className="flex items-center gap-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-800">Workers List</h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Total:{" "}
              <span className="font-semibold text-slate-700">
                {workers.length}
              </span>{" "}
              workers
              {workers.length > 0 && (
                <>
                  {" "}
                  • Avg Rate:{" "}
                  <span className="font-semibold text-slate-700">
                    ₹{formatINR(avgRate)}
                  </span>
                  /day
                </>
              )}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onAdd}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors cursor-pointer"
        >
          <UserPlus className="h-4 w-4" />
          Add Worker
        </button>
      </div>

      {/* Search Bar */}
      {workers.length > 0 && (
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Naam, role ya phone number se search karein..."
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
      )}

      {/* Empty States */}
      {workers.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-white p-10 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
            <Users className="h-6 w-6" />
          </div>
          <h3 className="text-base font-semibold text-slate-800">
            Abhi koi worker add nahi hai
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Apne marble polish workers ka naam aur daily rate add karke shuru
            karein.
          </p>
          <button
            type="button"
            onClick={onAdd}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors cursor-pointer"
          >
            <UserPlus className="h-4 w-4" />
            Pehla Worker Jodein
          </button>
        </div>
      ) : filteredWorkers.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
          <p className="text-sm text-slate-600">
            "<span className="font-semibold">{searchQuery}</span>" ke liye koi
            worker nahi mila.
          </p>
        </div>
      ) : (
        /* Workers Grid */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredWorkers.map((worker) => {
            const rate = Number(worker.dailyRate || 0);
            const isConfirming = confirmDeleteId === worker.id;

            return (
              <div
                key={worker.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-xs hover:shadow-sm transition-shadow"
              >
                <div>
                  {/* Card Top */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-800 text-sm font-bold text-white">
                        {getInitials(worker.name)}
                      </div>
                      <div className="min-w-0">
                        <h3 className="truncate text-base font-semibold text-slate-800">
                          {worker.name}
                        </h3>
                        <span className="inline-block mt-0.5 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                          {worker.role || "Worker"}
                        </span>
                      </div>
                    </div>

                    <div className="shrink-0 text-right">
                      <div className="inline-flex items-center text-base font-bold text-emerald-700">
                        <IndianRupee className="h-3.5 w-3.5" />
                        {formatINR(rate)}
                      </div>
                      <p className="text-[11px] text-slate-400">per Single</p>
                    </div>
                  </div>

                  {/* Phone */}
                  <div className="mt-3 flex items-center gap-2 text-xs text-slate-600">
                    <Phone className="h-3.5 w-3.5 text-slate-400" />
                    {worker.phone ? (
                      <a
                        href={`tel:${worker.phone}`}
                        className="font-medium text-blue-600 hover:underline"
                      >
                        {worker.phone}
                      </a>
                    ) : (
                      <span className="text-slate-400">
                        Number add nahi hai
                      </span>
                    )}
                  </div>

                  {/* Rate Breakdown */}
                  <div className="mt-3 grid grid-cols-3 gap-1.5 rounded-xl bg-slate-50 p-2 text-center border border-slate-100">
                    <div>
                      <p className="text-[10px] font-medium text-amber-700">
                        Half (0.5)
                      </p>
                      <p className="text-xs font-semibold text-slate-700">
                        ₹{formatINR(rate * 0.5)}
                      </p>
                    </div>
                    <div className="border-x border-slate-200">
                      <p className="text-[10px] font-medium text-blue-700">
                        Dedhi (1.5)
                      </p>
                      <p className="text-xs font-semibold text-slate-700">
                        ₹{formatINR(rate * 1.5)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-medium text-purple-700">
                        Double (2)
                      </p>
                      <p className="text-xs font-semibold text-slate-700">
                        ₹{formatINR(rate * 2)}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Card Actions */}
                <div className="mt-4 pt-3 border-t border-slate-100">
                  {isConfirming ? (
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-red-600">
                        Delete karein?
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
                        >
                          Nahi
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onDelete(worker.id);
                            setConfirmDeleteId(null);
                          }}
                          className="rounded-lg bg-red-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-red-700 cursor-pointer"
                        >
                          Haan, Delete
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => onEdit(worker)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(worker.id)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    </div>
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
