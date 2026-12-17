const WORKERS_KEY = "marble_polish_workers_v1";
const ATTENDANCE_KEY = "marble_polish_attendance_v1";
const ADVANCES_KEY = "marble_polish_advances_v1";

// Workers load/save
export function loadWorkers() {
  try {
    const data = localStorage.getItem(WORKERS_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error("Workers load karne me error:", error);
    return [];
  }
}

export function saveWorkers(workers) {
  try {
    localStorage.setItem(WORKERS_KEY, JSON.stringify(workers));
  } catch (error) {
    console.error("Workers save karne me error:", error);
  }
}

// Attendance load/save
export function loadAttendance() {
  try {
    const data = localStorage.getItem(ATTENDANCE_KEY);
    return data ? JSON.parse(data) : {};
  } catch (error) {
    console.error("Attendance load karne me error:", error);
    return {};
  }
}

export function saveAttendance(attendance) {
  try {
    localStorage.setItem(ATTENDANCE_KEY, JSON.stringify(attendance));
  } catch (error) {
    console.error("Attendance save karne me error:", error);
  }
}

// Advances / Kharchi load/save
export function loadAdvances() {
  try {
    const data = localStorage.getItem(ADVANCES_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error("Advances load karne me error:", error);
    return [];
  }
}

export function saveAdvances(advances) {
  try {
    localStorage.setItem(ADVANCES_KEY, JSON.stringify(advances));
  } catch (error) {
    console.error("Advances save karne me error:", error);
  }
}

// JSON Backup Download karna (Workers + Attendance + Advances)
export function exportBackupData(workers, attendance, advances = []) {
  const backupPayload = {
    app: "MarblePolishAttendance",
    version: 2,
    exportedAt: new Date().toISOString(),
    workers,
    attendance,
    advances,
  };

  const blob = new Blob([JSON.stringify(backupPayload, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const today = new Date().toISOString().slice(0, 10);

  link.href = url;
  link.download = `marble-attendance-backup-${today}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// JSON Backup Restore karna (v1 aur v2 dono backup support karta hai)
export function importBackupData(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target.result);

        if (
          !parsed ||
          !Array.isArray(parsed.workers) ||
          typeof parsed.attendance !== "object" ||
          parsed.attendance === null
        ) {
          reject(
            new Error(
              "Galat backup file! Sahi JSON backup file select karein.",
            ),
          );
          return;
        }

        const safeAdvances = Array.isArray(parsed.advances)
          ? parsed.advances
          : [];

        saveWorkers(parsed.workers);
        saveAttendance(parsed.attendance);
        saveAdvances(safeAdvances);

        resolve({
          workers: parsed.workers,
          attendance: parsed.attendance,
          advances: safeAdvances,
        });
      } catch {
        reject(
          new Error(
            "File read nahi ho payi. Check karein ki valid JSON file hai.",
          ),
        );
      }
    };

    reader.onerror = () => reject(new Error("File read karne me error aayi."));
    reader.readAsText(file);
  });
}
