// Attendance ke 5 options (Absent, Half, Single, Dedhi, Double)
export const ATTENDANCE_OPTIONS = [
  {
    value: 0,
    label: "Absent",
    short: "A",
    color: "bg-red-100 text-red-700 border-red-300",
    activeBg: "bg-red-600 text-white border-red-600",
  },
  {
    value: 0.5,
    label: "Half",
    short: "0.5",
    color: "bg-amber-100 text-amber-700 border-amber-300",
    activeBg: "bg-amber-500 text-white border-amber-500",
  },
  {
    value: 1,
    label: "Single",
    short: "1",
    color: "bg-emerald-100 text-emerald-700 border-emerald-300",
    activeBg: "bg-emerald-600 text-white border-emerald-600",
  },
  {
    value: 1.5,
    label: "Dedhi",
    short: "1.5",
    color: "bg-blue-100 text-blue-700 border-blue-300",
    activeBg: "bg-blue-600 text-white border-blue-600",
  },
  {
    value: 2,
    label: "Double",
    short: "2",
    color: "bg-purple-100 text-purple-700 border-purple-300",
    activeBg: "bg-purple-600 text-white border-purple-600",
  },
];

// Aaj ki date 'YYYY-MM-DD' format me (Local Time / IST safe)
export function getTodayDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// Date ko +1 ya -1 din aage-piche karne ke liye
export function shiftDate(dateStr, days) {
  const [year, month, day] = dateStr.split("-").map(Number);
  const date = new Date(year, month - 1, day + days);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

// UI par dikhane ke liye readable date (e.g., "17 Dec 2026, Thu")
export function formatDisplayDate(dateStr) {
  const [year, month, day] = dateStr.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    weekday: "short",
  });
}

// Kisi mahine ki sabhi dates ki list (Monthly Report ke liye)
// month: 1 se 12 tak
export function getMonthDates(year, month) {
  const daysInMonth = new Date(year, month, 0).getDate();
  const dates = [];
  const m = String(month).padStart(2, "0");

  for (let d = 1; d <= daysInMonth; d++) {
    dates.push(`${year}-${m}-${String(d).padStart(2, "0")}`);
  }
  return dates;
}

export const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
