import React, { useState } from "react";
import useInventoryStore from "../store/inventoryStore";
import useFieldStore from "../store/fieldStore";
import { useTranslation } from "../i18n/translations";
import AddInventoryModal from "../components/AddInventoryModal";

const typeConfig = {
  fertilizer: { icon: "🌿", color: "#2e7d32", bg: "#e8f5e9", label: "Fertilizer" },
  insecticide: { icon: "🐛", color: "#e65100", bg: "#fff3e0", label: "Insecticide" },
  herbicide:   { icon: "🌾", color: "#1565c0", bg: "#e3f2fd", label: "Herbicide" },
  fungicide:   { icon: "🍄", color: "#6a1b9a", bg: "#f3e5f5", label: "Fungicide" },
  other:       { icon: "📦", color: "#546e7a", bg: "#eceff1", label: "Other" },
};

const UseItemModal = ({ item, onClose, onUse, language }) => {
  const { t } = useTranslation(language);
  const [qty, setQty] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");

  const handleUse = () => {
    const used = parseFloat(qty);
    if (!qty || isNaN(used) || used <= 0) { setError("Enter a valid quantity"); return; }
    if (used > parseFloat(item.quantity)) { setError("Cannot exceed available stock"); return; }
    onUse(item.id, used, note);
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-container" style={{ maxWidth: 380 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Record Usage 📝</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="modal-form">
          <p style={{ marginBottom: 16, color: "var(--gray-600)" }}>
            <strong>{item.name}</strong> — Available: <strong>{item.quantity} {item.unit}</strong>
          </p>
          <div className="form-group">
            <label>Quantity Used ({item.unit}) *</label>
            <input
              type="number"
              value={qty}
              onChange={(e) => { setQty(e.target.value); setError(""); }}
              placeholder={`Max: ${item.quantity}`}
              min="0.1"
              step="0.1"
              max={item.quantity}
              className={error ? "input-error" : ""}
            />
            {error && <span className="error-msg">{error}</span>}
          </div>
          <div className="form-group">
            <label>Note (optional)</label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. Applied to North Paddy Field"
            />
          </div>
          <div className="modal-actions">
            <button className="btn-secondary" onClick={onClose}>{t("cancel")}</button>
            <button className="btn-primary" onClick={handleUse}>Record Use</button>
          </div>
        </div>
      </div>
    </div>
  );
};

const InventoryCard = ({ item, onEdit, onDelete, onUse }) => {
  const config = typeConfig[item.type] || typeConfig.other;
  const qty = parseFloat(item.quantity);
  const lowAlert = parseFloat(item.lowStockAlert || 10);
  const isLow = qty <= lowAlert;
  const isOut = qty === 0;

  return (
    <div className={`inventory-card ${isLow ? "inventory-card--low" : ""}`}>
      {isLow && (
        <div className="low-stock-badge">{isOut ? "⛔ Out of Stock" : "⚠️ Low Stock"}</div>
      )}
      <div className="inventory-card__header">
        <div className="inventory-type-icon" style={{ background: config.bg, color: config.color }}>
          {config.icon}
        </div>
        <div className="inventory-info">
          <h3 className="inventory-name">{item.name}</h3>
          {item.brand && <p className="inventory-brand">{item.brand}</p>}
        </div>
        <span className="inventory-type-badge" style={{ background: config.bg, color: config.color }}>
          {config.label}
        </span>
      </div>

      {/* Stock Bar */}
      <div className="stock-display">
        <div className="stock-numbers">
          <span className="stock-qty" style={{ color: isOut ? "var(--red)" : isLow ? "#e65100" : "var(--green-primary)" }}>
            {item.quantity} {item.unit}
          </span>
          <span className="stock-label">in stock</span>
        </div>
        <div className="stock-bar-bg">
          <div
            className="stock-bar-fill"
            style={{
              width: `${Math.min(100, (qty / (lowAlert * 3)) * 100)}%`,
              background: isOut ? "var(--red)" : isLow ? "#ff9800" : "var(--green-light)",
            }}
          />
        </div>
      </div>

      {item.usedFor && (
        <p className="inventory-used-for">🌱 Used for: <strong>{item.usedFor}</strong></p>
      )}
      {item.notes && (
        <p className="inventory-notes">📝 {item.notes}</p>
      )}

      <div className="inventory-actions">
        <button className="inv-action-btn inv-action-btn--use" onClick={() => onUse(item)} disabled={isOut}>
          📊 Record Use
        </button>
        <button className="inv-action-btn inv-action-btn--edit" onClick={() => onEdit(item)}>
          ✏️ Edit
        </button>
        <button className="inv-action-btn inv-action-btn--delete" onClick={() => onDelete(item)}>
          🗑️
        </button>
      </div>
    </div>
  );
};

const InventoryPage = () => {
  const { items, deleteItem, recordUsage, getLowStockItems } = useInventoryStore();
  const { language } = useFieldStore();
  const { t } = useTranslation(language);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [useItem, setUseItem] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [toast, setToast] = useState(null);
  const [filterType, setFilterType] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(null), 3000); };

  const lowStockCount = getLowStockItems().length;

  const filtered = items.filter((item) => {
    const matchType = filterType === "all" || item.type === filterType;
    const matchSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.brand || "").toLowerCase().includes(searchQuery.toLowerCase());
    return matchType && matchSearch;
  });

  const handleDeleteConfirm = () => {
    if (confirmDelete) {
      deleteItem(confirmDelete.id);
      showToast("Item removed from inventory.");
      setConfirmDelete(null);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">{t("inventory")}</h1>
          <p className="page-subtitle">{items.length} items · {lowStockCount > 0 ? `⚠️ ${lowStockCount} low stock` : "All stocked"}</p>
        </div>
        <button className="btn-primary btn-add" onClick={() => { setEditingItem(null); setIsModalOpen(true); }}>
          + Add Item
        </button>
      </div>

      {/* Type Filter */}
      <div className="field-controls">
        <input
          type="text"
          className="search-input"
          placeholder="🔍 Search products..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        <div className="filter-tabs" style={{ flexWrap: "wrap" }}>
          {["all", "fertilizer", "insecticide", "herbicide", "fungicide", "other"].map((type) => (
            <button
              key={type}
              className={`filter-tab ${filterType === type ? "active" : ""}`}
              onClick={() => setFilterType(type)}
            >
              {type === "all" ? "All" : typeConfig[type]?.icon + " " + typeConfig[type]?.label}
            </button>
          ))}
        </div>
      </div>

      {/* Low Stock Alert Banner */}
      {lowStockCount > 0 && (
        <div className="low-stock-banner">
          ⚠️ <strong>{lowStockCount} item{lowStockCount > 1 ? "s" : ""}</strong> running low on stock. Restock soon!
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state__icon">🧪</div>
          <p className="empty-state__text">No inventory items yet.</p>
          <p className="empty-state__sub">Add fertilizers, pesticides, and herbicides you have on the farm.</p>
          <button className="btn-primary" onClick={() => { setEditingItem(null); setIsModalOpen(true); }}>
            + Add Item
          </button>
        </div>
      ) : (
        <div className="inventory-grid">
          {filtered.map((item) => (
            <InventoryCard
              key={item.id}
              item={item}
              onEdit={(i) => { setEditingItem(i); setIsModalOpen(true); }}
              onDelete={setConfirmDelete}
              onUse={setUseItem}
            />
          ))}
        </div>
      )}

      <AddInventoryModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        editingItem={editingItem}
        onSuccess={showToast}
        language={language}
      />

      {useItem && (
        <UseItemModal
          item={useItem}
          onClose={() => setUseItem(null)}
          onUse={(id, qty, note) => { recordUsage(id, qty, note); showToast(`Recorded: ${qty} ${useItem.unit} used.`); }}
          language={language}
        />
      )}

      {confirmDelete && (
        <div className="modal-overlay">
          <div className="confirm-dialog">
            <p className="confirm-msg">Remove this item from inventory?</p>
            <p className="confirm-field-name">"{confirmDelete.name}"</p>
            <div className="confirm-actions">
              <button className="btn-secondary" onClick={() => setConfirmDelete(null)}>{t("cancel")}</button>
              <button className="btn-danger" onClick={handleDeleteConfirm}>{t("delete")}</button>
            </div>
          </div>
        </div>
      )}

      {toast && <div className="toast toast--success">✅ {toast}</div>}
    </div>
  );
};

export default InventoryPage;
