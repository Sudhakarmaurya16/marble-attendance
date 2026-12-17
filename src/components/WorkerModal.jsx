import { useEffect, useState } from "react";
import { X, UserPlus, Save } from "lucide-react";

const ROLE_SUGGESTIONS = [
  "Polisher",
  "Mistri",
  "Helper",
  "Grinder Operator",
  "Floor Cleaner",
];

function generateId() {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }
  return `w_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export default function WorkerModal({
  isOpen,
  onClose,
  onSave,
  editingWorker,
}) {
  const [name, setName] = useState("");
  const [role, setRole] = useState("Polisher");
  const [phone, setPhone] = useState("");
  const [dailyRate, setDailyRate] = useState("");
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!isOpen) return;

    if (editingWorker) {
      setName(editingWorker.name || "");
      setRole(editingWorker.role || "Polisher");
      setPhone(editingWorker.phone || "");
      setDailyRate(
        editingWorker.dailyRate !== undefined
          ? String(editingWorker.dailyRate)
          : "",
      );
    } else {
      setName("");
      setRole("Polisher");
      setPhone("");
      setDailyRate("");
    }
    setErrors({});
  }, [isOpen, editingWorker]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const validate = () => {
    const newErrors = {};
    const trimmedName = name.trim();
    const trimmedPhone = phone.replace(/\D/g, "");
    const parsedRate = Number(dailyRate);

    if (!trimmedName) {
      newErrors.name = "Worker ka naam zaroori hai.";
    } else if (trimmedName.length < 2) {
      newErrors.name = "Naam kam se kam 2 letters ka hona chahiye.";
    }

    if (trimmedPhone && trimmedPhone.length !== 10) {
      newErrors.phone =
        "Mobile number 10 digits ka hona chahiye (ya khali chhod dein).";
    }

    if (!dailyRate || Number.isNaN(parsedRate) || parsedRate <= 0) {
      newErrors.dailyRate = "Sahi daily rate dalein (0 se zyada).";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const workerData = {
      id: editingWorker ? editingWorker.id : generateId(),
      name: name.trim(),
      role: role.trim() || "Worker",
      phone: phone.replace(/\D/g, ""),
      dailyRate: Number(dailyRate),
    };

    onSave(workerData);
    onClose();
  };

  const ratePreview = Number(dailyRate);
  const showPreview = !Number.isNaN(ratePreview) && ratePreview > 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-white shadow-xl border border-slate-200 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 bg-slate-50">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white">
              {editingWorker ? (
                <Save className="h-4.5 w-4.5" />
              ) : (
                <UserPlus className="h-4.5 w-4.5" />
              )}
            </div>
            <h2 className="text-lg font-semibold text-slate-800">
              {editingWorker ? "Worker Edit Karein" : "Naya Worker Jodein"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200/70 hover:text-slate-600 transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Worker Ka Naam <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Ramesh Kumar"
              autoFocus
              className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-800 outline-none transition-colors ${
                errors.name
                  ? "border-red-400 bg-red-50/40 focus:border-red-500"
                  : "border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              }`}
            />
            {errors.name && (
              <p className="mt-1 text-xs text-red-600">{errors.name}</p>
            )}
          </div>

          {/* Role */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Kaam / Role
            </label>
            <input
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="Polisher, Helper, Mistri..."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {ROLE_SUGGESTIONS.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setRole(item)}
                  className={`rounded-full px-2.5 py-1 text-xs font-medium border transition-colors cursor-pointer ${
                    role === item
                      ? "bg-blue-600 text-white border-blue-600"
                      : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          {/* Daily Rate */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Daily Rate (1 Single Haziri ka ₹){" "}
              <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-500">
                ₹
              </span>
              <input
                type="number"
                inputMode="numeric"
                min="1"
                step="any"
                value={dailyRate}
                onChange={(e) => setDailyRate(e.target.value)}
                placeholder="e.g. 600"
                className={`w-full rounded-xl border pl-8 pr-3.5 py-2.5 text-sm text-slate-800 outline-none transition-colors ${
                  errors.dailyRate
                    ? "border-red-400 bg-red-50/40 focus:border-red-500"
                    : "border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                }`}
              />
            </div>
            {errors.dailyRate && (
              <p className="mt-1 text-xs text-red-600">{errors.dailyRate}</p>
            )}

            {/* Instant Rate Preview */}
            {showPreview && (
              <div className="mt-2 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-2.5 text-center border border-slate-200">
                <div>
                  <p className="text-[11px] text-amber-700 font-medium">
                    Half (0.5)
                  </p>
                  <p className="text-xs font-semibold text-slate-800">
                    ₹
                    {(ratePreview * 0.5).toLocaleString("en-IN", {
                      maximumFractionDigits: 2,
                    })}
                  </p>
                </div>
                <div className="border-x border-slate-200">
                  <p className="text-[11px] text-blue-700 font-medium">
                    Dedhi (1.5)
                  </p>
                  <p className="text-xs font-semibold text-slate-800">
                    ₹
                    {(ratePreview * 1.5).toLocaleString("en-IN", {
                      maximumFractionDigits: 2,
                    })}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-purple-700 font-medium">
                    Double (2)
                  </p>
                  <p className="text-xs font-semibold text-slate-800">
                    ₹
                    {(ratePreview * 2).toLocaleString("en-IN", {
                      maximumFractionDigits: 2,
                    })}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Phone */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Mobile Number{" "}
              <span className="text-xs font-normal text-slate-400">
                (Optional)
              </span>
            </label>
            <input
              type="tel"
              inputMode="numeric"
              maxLength={10}
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
              placeholder="10 digit number"
              className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-800 outline-none transition-colors ${
                errors.phone
                  ? "border-red-400 bg-red-50/40 focus:border-red-500"
                  : "border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              }`}
            />
            {errors.phone && (
              <p className="mt-1 text-xs text-red-600">{errors.phone}</p>
            )}
          </div>

          {/* Buttons */}
          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors cursor-pointer"
            >
              {editingWorker ? (
                <Save className="h-4 w-4" />
              ) : (
                <UserPlus className="h-4 w-4" />
              )}
              {editingWorker ? "Update Worker" : "Save Worker"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
