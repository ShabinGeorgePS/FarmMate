import { create } from "zustand";
import { persist } from "zustand/middleware";

const useInventoryStore = create(
  persist(
    (set, get) => ({
      items: [],

      addItem: (item) =>
        set((state) => ({
          items: [
            ...state.items,
            {
              ...item,
              id: Date.now().toString(),
              createdAt: new Date().toISOString(),
              usageLog: [],
            },
          ],
        })),

      updateItem: (id, updates) =>
        set((state) => ({
          items: state.items.map((item) =>
            item.id === id
              ? { ...item, ...updates, updatedAt: new Date().toISOString() }
              : item
          ),
        })),

      deleteItem: (id) =>
        set((state) => ({
          items: state.items.filter((item) => item.id !== id),
        })),

      // Record usage of an inventory item
      recordUsage: (id, usedQty, note = "") =>
        set((state) => ({
          items: state.items.map((item) => {
            if (item.id !== id) return item;
            const newQty = Math.max(0, parseFloat(item.quantity) - parseFloat(usedQty));
            return {
              ...item,
              quantity: newQty,
              usageLog: [
                ...(item.usageLog || []),
                {
                  date: new Date().toISOString(),
                  usedQty,
                  note,
                  remainingAfter: newQty,
                },
              ],
              updatedAt: new Date().toISOString(),
            };
          }),
        })),

      getLowStockItems: (threshold = 10) =>
        get().items.filter(
          (item) => parseFloat(item.quantity) <= threshold
        ),

      getItemsByType: (type) =>
        get().items.filter((item) => item.type === type),

      getItemById: (id) => get().items.find((item) => item.id === id),
    }),
    { name: "farmmate-inventory" }
  )
);

export default useInventoryStore;
