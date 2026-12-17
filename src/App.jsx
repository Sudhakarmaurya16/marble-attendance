import { useEffect, useState } from "react";
import { CheckCircle2, AlertCircle, Upload, X } from "lucide-react";
import Navbar from "./components/Navbar";
import DailyAttendance from "./components/DailyAttendance";
import AdvancesManager from "./components/AdvancesManager";
import MonthlyReport from "./components/MonthlyReport";
import WorkersList from "./components/WorkersList";
import WorkerModal from "./components/WorkerModal";
import { getTodayDate } from "./utils/dateHelpers";
import {
  loadWorkers,
  saveWorkers,
  loadAttendance,
  saveAttendance,
  loadAdvances,
  saveAdvances,
  exportBackupData,
  importBackupData,
} from "./utils/storage";

export default function App() {
  const [activeTab, setActiveTab] = useState("attendance"); // 'attendance' | 'advances' | 'report' | 'workers'
  const [selectedDate, setSelectedDate] = useState(() => getTodayDate());

  const [workers, setWorkers] = useState(() => loadWorkers());
  const [attendance, setAttendance] = useState(() => loadAttendance());
  const [advances, setAdvances] = useState(() => loadAdvances());

  const [isWorkerModalOpen, setIsWorkerModalOpen] = useState(false);
  const [editingWorker, setEditingWorker] = useState(null);

  const [pendingRestoreFile, setPendingRestoreFile] = useState(null);
  const [toast, setToast] = useState(null);

  // Auto-save to localStorage
  useEffect(() => {
    saveWorkers(workers);
  }, [workers]);

  useEffect(() => {
    saveAttendance(attendance);
  }, [attendance]);

  useEffect(() => {
    saveAdvances(advances);
  }, [advances]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
  };

  // Worker Handlers
  const handleOpenAddWorker = () => {
    setEditingWorker(null);
    setIsWorkerModalOpen(true);
  };

  const handleOpenEditWorker = (worker) => {
    setEditingWorker(worker);
    setIsWorkerModalOpen(true);
  };

  const handleSaveWorker = (workerData) => {
    setWorkers((prev) => {
      const exists = prev.some((w) => w.id === workerData.id);
      if (exists) {
        return prev.map((w) => (w.id === workerData.id ? workerData : w));
      }
      return [...prev, workerData];
    });

    showToast(
      editingWorker
        ? `${workerData.name} ki details update ho gayi.`
        : `${workerData.name} list me add ho gaye.`,
    );
  };

  const handleDeleteWorker = (workerId) => {
    const target = workers.find((w) => w.id === workerId);
    setWorkers((prev) => prev.filter((w) => w.id !== workerId));

    setAttendance((prev) => {
      const next = {};
      Object.entries(prev).forEach(([dateKey, dayMap]) => {
        if (!dayMap || typeof dayMap !== "object") return;
        const { [workerId]: _removed, ...rest } = dayMap;
        if (Object.keys(rest).length > 0) {
          next[dateKey] = rest;
        }
      });
      return next;
    });

    setAdvances((prev) => prev.filter((a) => a.workerId !== workerId));

    if (target) {
      showToast(`${target.name} ko remove kar diya gaya.`);
    }
  };

  // Attendance Handlers
  const handleMarkAttendance = (dateStr, workerId, value) => {
    setAttendance((prev) => {
      const prevDay = prev[dateStr] || {};
      const nextDay = { ...prevDay };

      if (value === null || value === undefined) {
        delete nextDay[workerId];
      } else {
        nextDay[workerId] = value;
      }

      const next = { ...prev };
      if (Object.keys(nextDay).length === 0) {
        delete next[dateStr];
      } else {
        next[dateStr] = nextDay;
      }
      return next;
    });
  };

  const handleBulkMark = (dateStr, value) => {
    setAttendance((prev) => {
      const next = { ...prev };

      if (value === null || value === undefined) {
        delete next[dateStr];
        return next;
      }

      const dayMap = {};
      workers.forEach((w) => {
        dayMap[w.id] = value;
      });
      next[dateStr] = dayMap;
      return next;
    });

    showToast(
      value === null
        ? "Is din ki attendance clear ho gayi."
        : "Sabhi workers ko Single (1) mark kar diya gaya.",
    );
  };

  // Advance / Kharchi Handlers
  const handleAddAdvance = (entry) => {
    setAdvances((prev) => [entry, ...prev]);
    const worker = workers.find((w) => w.id === entry.workerId);
    showToast(
      `${worker?.name || "Worker"} ke liye ₹${entry.amount} ${entry.type} save ho gaya.`,
    );
  };

  const handleDeleteAdvance = (advanceId) => {
    setAdvances((prev) => prev.filter((a) => a.id !== advanceId));
    showToast("Advance / Kharchi entry delete ho gayi.");
  };

  // Backup & Restore
  const handleExportBackup = () => {
    exportBackupData(workers, attendance, advances);
    showToast("Full backup (Attendance + Kharchi) download ho gaya.");
  };

  const handleSelectBackupFile = (file) => {
    const hasExistingData =
      workers.length > 0 ||
      Object.keys(attendance).length > 0 ||
      advances.length > 0;

    if (hasExistingData) {
      setPendingRestoreFile(file);
    } else {
      executeRestore(file);
    }
  };

  const executeRestore = async (file) => {
    try {
      const restored = await importBackupData(file);
      setWorkers(restored.workers);
      setAttendance(restored.attendance);
      setAdvances(restored.advances || []);
      setPendingRestoreFile(null);
      showToast(
        `Backup restore ho gaya (${restored.workers.length} workers, ${restored.advances.length} kharchi entries).`,
      );
    } catch (error) {
      setPendingRestoreFile(null);
      showToast(error.message || "Backup restore fail ho gaya.", "error");
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 print:bg-white">
      <Navbar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        workersCount={workers.length}
        onExportBackup={handleExportBackup}
        onSelectBackupFile={handleSelectBackupFile}
      />

      <main className="mx-auto max-w-6xl px-3 sm:px-4 pt-5 pb-24 md:pb-10 print:p-0">
        {activeTab === "attendance" && (
          <DailyAttendance
            workers={workers}
            attendance={attendance}
            selectedDate={selectedDate}
            onDateChange={setSelectedDate}
            onMarkAttendance={handleMarkAttendance}
            onBulkMark={handleBulkMark}
            onAddWorker={handleOpenAddWorker}
          />
        )}

        {activeTab === "advances" && (
          <AdvancesManager
            workers={workers}
            advances={advances}
            onAddAdvance={handleAddAdvance}
            onDeleteAdvance={handleDeleteAdvance}
            onAddWorker={handleOpenAddWorker}
          />
        )}

        {activeTab === "report" && (
          <MonthlyReport
            workers={workers}
            attendance={attendance}
            advances={advances}
            onAddWorker={handleOpenAddWorker}
          />
        )}

        {activeTab === "workers" && (
          <WorkersList
            workers={workers}
            onAdd={handleOpenAddWorker}
            onEdit={handleOpenEditWorker}
            onDelete={handleDeleteWorker}
          />
        )}
      </main>

      {/* Add / Edit Worker Modal */}
      <WorkerModal
        isOpen={isWorkerModalOpen}
        onClose={() => {
          setIsWorkerModalOpen(false);
          setEditingWorker(null);
        }}
        onSave={handleSaveWorker}
        editingWorker={editingWorker}
      />

      {/* Restore Confirmation Modal */}
      {pendingRestoreFile && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[2px] print:hidden"
          onClick={() => setPendingRestoreFile(null)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                  <Upload className="h-4.5 w-4.5" />
                </div>
                <h3 className="text-base font-bold text-slate-800">
                  Backup Restore Karein?
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPendingRestoreFile(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-3 text-sm text-slate-600">
              File{" "}
              <span className="font-semibold text-slate-800">
                {pendingRestoreFile.name}
              </span>{" "}
              restore karne par abhi ka sara data (Attendance aur Kharchi)
              replace ho jayega.
            </p>

            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setPendingRestoreFile(null)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => executeRestore(pendingRestoreFile)}
                className="rounded-xl bg-amber-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-amber-600 cursor-pointer"
              >
                Haan, Restore Karein
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-20 md:bottom-6 right-4 z-50 flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium shadow-lg print:hidden bg-slate-900 text-white border-slate-700">
          {toast.type === "error" ? (
            <AlertCircle className="h-4 w-4 text-red-400 shrink-0" />
          ) : (
            <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
          )}
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
