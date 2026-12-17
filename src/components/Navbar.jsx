import { useRef } from "react";
import {
  ClipboardCheck,
  BarChart3,
  Users,
  Wallet,
  Download,
  Upload,
  Sparkles,
} from "lucide-react";

const NAV_ITEMS = [
  {
    id: "attendance",
    label: "Attendance",
    mobileLabel: "Haziri",
    icon: ClipboardCheck,
  },
  {
    id: "advances",
    label: "Advance / Kharchi",
    mobileLabel: "Kharchi",
    icon: Wallet,
  },
  {
    id: "report",
    label: "Monthly Report",
    mobileLabel: "Report",
    icon: BarChart3,
  },
  { id: "workers", label: "Workers", mobileLabel: "Workers", icon: Users },
];

export default function Navbar({
  activeTab,
  onTabChange,
  workersCount,
  onExportBackup,
  onSelectBackupFile,
}) {
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      onSelectBackupFile(file);
    }
    e.target.value = "";
  };

  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        accept=".json,application/json"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Top Header */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-slate-900 text-white shadow-sm print:hidden">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          {/* Brand Logo */}
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500 text-slate-950 shadow-xs">
              <Sparkles className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h1 className="truncate text-sm sm:text-base font-bold tracking-tight text-white">
                Marble Polish Haziri
              </h1>
              <p className="hidden sm:block text-[11px] text-slate-400">
                Attendance, Kharchi & Monthly Hisab
              </p>
            </div>
          </div>

          {/* Desktop Navigation Tabs */}
          <nav className="hidden md:flex items-center gap-1 rounded-xl bg-slate-800/90 p-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onTabChange(item.id)}
                  className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition-colors cursor-pointer ${
                    isActive
                      ? "bg-amber-500 text-slate-950 shadow-xs"
                      : "text-slate-300 hover:bg-slate-700/70 hover:text-white"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                  {item.id === "workers" && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[11px] font-bold ${
                        isActive
                          ? "bg-slate-950/15 text-slate-950"
                          : "bg-slate-700 text-slate-200"
                      }`}
                    >
                      {workersCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Backup & Restore Buttons */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={onExportBackup}
              title="JSON Backup Download Karein"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-2.5 sm:px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700 hover:text-white transition-colors cursor-pointer"
            >
              <Download className="h-3.5 w-3.5 text-emerald-400" />
              <span className="hidden sm:inline">Backup</span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title="Backup File Restore Karein"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-2.5 sm:px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700 hover:text-white transition-colors cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5 text-amber-400" />
              <span className="hidden sm:inline">Restore</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur-sm md:hidden print:hidden">
        <div className="grid grid-cols-4">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`flex flex-col items-center justify-center gap-1 py-2 text-[11px] font-semibold transition-colors cursor-pointer ${
                  isActive ? "text-blue-600" : "text-slate-500"
                }`}
              >
                <div
                  className={`flex items-center justify-center rounded-xl px-3 py-1 ${
                    isActive ? "bg-blue-50" : ""
                  }`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <span className="truncate">
                  {item.mobileLabel}
                  {item.id === "workers" ? ` (${workersCount})` : ""}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
