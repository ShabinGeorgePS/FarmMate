import { create } from "zustand";
import { persist } from "zustand/middleware";

const useWorkerStore = create(
  persist(
    (set, get) => ({
      workers: [],
      attendance: {}, // { "YYYY-MM-DD": { workerId: "present"|"absent" } }

      addWorker: (worker) =>
        set((state) => ({
          workers: [
            ...state.workers,
            {
              ...worker,
              id: Date.now().toString(),
              createdAt: new Date().toISOString(),
            },
          ],
        })),

      updateWorker: (id, updates) =>
        set((state) => ({
          workers: state.workers.map((w) =>
            w.id === id ? { ...w, ...updates, updatedAt: new Date().toISOString() } : w
          ),
        })),

      deleteWorker: (id) =>
        set((state) => ({
          workers: state.workers.filter((w) => w.id !== id),
        })),

      // Mark attendance for today
      markAttendance: (workerId, status, date) => {
        const key = date || new Date().toISOString().split("T")[0];
        set((state) => ({
          attendance: {
            ...state.attendance,
            [key]: {
              ...(state.attendance[key] || {}),
              [workerId]: status,
            },
          },
        }));
      },

      // Get attendance for a specific date
      getAttendanceForDate: (date) => {
        const key = date || new Date().toISOString().split("T")[0];
        return get().attendance[key] || {};
      },

      // Get present workers for today
      getPresentWorkers: (date) => {
        const key = date || new Date().toISOString().split("T")[0];
        const dayAttendance = get().attendance[key] || {};
        return get().workers.filter(
          (w) => dayAttendance[w.id] === "present" || dayAttendance[w.id] === undefined
        );
      },

      getAbsentWorkers: (date) => {
        const key = date || new Date().toISOString().split("T")[0];
        const dayAttendance = get().attendance[key] || {};
        return get().workers.filter((w) => dayAttendance[w.id] === "absent");
      },

      // Attendance history for a worker
      getWorkerAttendanceHistory: (workerId) => {
        const attendance = get().attendance;
        return Object.entries(attendance)
          .map(([date, records]) => ({ date, status: records[workerId] || "present" }))
          .sort((a, b) => new Date(b.date) - new Date(a.date))
          .slice(0, 30);
      },
    }),
    { name: "farmmate-workers" }
  )
);

export default useWorkerStore;
