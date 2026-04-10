import { create } from "zustand";
import { persist } from "zustand/middleware";

const useTaskStore = create(
  persist(
    (set, get) => ({
      tasks: [],

      addTask: (task) =>
        set((state) => ({
          tasks: [
            ...state.tasks,
            { ...task, id: Date.now().toString(), status: "pending", createdAt: new Date().toISOString() },
          ],
        })),

      updateTaskStatus: (id, status) =>
        set((state) => ({
          tasks: state.tasks.map((t) =>
            t.id === id ? { ...t, status, updatedAt: new Date().toISOString() } : t
          ),
        })),

      reassignTask: (id, newWorkerIds) =>
        set((state) => ({
          tasks: state.tasks.map((t) =>
            t.id === id
              ? { ...t, assignedTo: newWorkerIds, reassigned: true, updatedAt: new Date().toISOString() }
              : t
          ),
        })),

      deleteTask: (id) =>
        set((state) => ({ tasks: state.tasks.filter((t) => t.id !== id) })),

      getTasksNeedingReassignment: (absentWorkerIds) =>
        get().tasks.filter(
          (t) => t.status !== "done" && t.assignedTo?.some((id) => absentWorkerIds.includes(id))
        ),
    }),
    { name: "farmmate-tasks" }
  )
);

export default useTaskStore;
