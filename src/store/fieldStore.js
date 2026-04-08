import { create } from "zustand";
import { persist } from "zustand/middleware";

const useFieldStore = create(
  persist(
    (set, get) => ({
      fields: [],
      language: "en",
      farmerName: "Farmer",

      setLanguage: (lang) => set({ language: lang }),
      setFarmerName: (name) => set({ farmerName: name }),

      addField: (field) =>
        set((state) => ({
          fields: [
            ...state.fields,
            {
              ...field,
              id: Date.now().toString(),
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            },
          ],
        })),

      updateField: (id, updates) =>
        set((state) => ({
          fields: state.fields.map((f) =>
            f.id === id ? { ...f, ...updates, updatedAt: new Date().toISOString() } : f
          ),
        })),

      deleteField: (id) =>
        set((state) => ({
          fields: state.fields.filter((f) => f.id !== id),
        })),

      getFieldById: (id) => get().fields.find((f) => f.id === id),

      getTotalArea: () =>
        get().fields.reduce((sum, f) => sum + parseFloat(f.areaSize || 0), 0),

      getActiveFields: () =>
        get().fields.filter((f) => f.status === "active"),
    }),
    {
      name: "farmmate-fields",
    }
  )
);

export default useFieldStore;
