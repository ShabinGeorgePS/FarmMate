import React, { useState, useEffect } from "react";
import useInventoryStore from "../store/inventoryStore";
import { useTranslation } from "../i18n/translations";
import QRScanner from "./QRScanner";

const TYPES = ["fertilizer", "insecticide", "herbicide", "fungicide", "other"];
const UNITS = ["kg", "g", "L", "mL", "bags", "bottles"];

const typeLabels = {
  fertilizer: "🌿 Fertilizer",
  insecticide: "🐛 Insecticide",
  herbicide: "🌾 Herbicide",
  fungicide: "🍄 Fungicide",
  other: "📦 Other",
};

const defaultForm = {
  name: "", type: "fertilizer", quantity: "", unit: "kg",
  usedFor: "", brand: "", notes: "", lowStockAlert: "10",
};

const AddInventoryModal = ({ isOpen, onClose, editingItem, onSuccess, language }) => {
  const { addItem, updateItem } = useInventoryStore();
  const { t } = useTranslation(language);
  const [form, setForm] = useState(defaultForm);
  const [errors, setErrors] = useState({});
  const [showScanner, setShowScanner] = useState(false);
  const [scannedInfo, setScannedInfo] = useState(null);

  useEffect(() => {
    if (editingItem) {
      setForm({
        name: editingItem.name || "",
        type: editingItem.type || "fertilizer",
        quantity: editingItem.quantity || "",
        unit: editingItem.unit || "kg",
        usedFor: editingItem.usedFor || "",
        brand: editingItem.brand || "",
        notes: editingItem.notes || "",
        lowStockAlert: editingItem.lowStockAlert || "10",
      });
    } else {
      setForm(defaultForm);
    }
    setErrors({});
    setScannedInfo(null);
  }, [editingItem, isOpen]);

  const handleQRScan = (data) => {
    // data may have: name, brand, type, unit, usedFor from QR JSON
    setForm((prev) => ({
      ...prev,
      name: data.name || prev.name,
      brand: data.brand || prev.brand,
      type: TYPES.includes(data.type) ? data.type : prev.type,
      unit: UNITS.includes(data.unit) ? data.unit : prev.unit,
      usedFor: data.usedFor || data.crop || prev.usedFor,
    }));
    setScannedInfo(data.name || "Product scanned successfully");
    setShowScanner(false);
  };

  const validate = () => {
    const newErrors = {};
    if (!form.name.trim()) newErrors.name = "Product name is required";
    if (!form.quantity || isNaN(form.quantity) || parseFloat(form.quantity) < 0)
      newErrors.quantity = "Valid quantity is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    if (editingItem) {
      updateItem(editingItem.id, form);
      onSuccess?.("Item updated successfully!");
    } else {
      addItem(form);
      onSuccess?.("Item added to inventory!");
    }
    onClose();
  };

  const handleChange = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: "" }));
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal-container" onClick={(e) => e.stopPropagation()}>
          <div className="modal-header">
            <h2>{editingItem ? "Edit Item" : "Add to Inventory"} 🧪</h2>
            <button className="modal-close" onClick={onClose}>✕</button>
          </div>

          <form onSubmit={handleSubmit} className="modal-form">

            {/* QR Scan Button */}
            {!editingItem && (
              <button
                type="button"
                className="qr-scan-btn"
                onClick={() => setShowScanner(true)}
              >
                <span className="qr-scan-icon">▣</span>
                Scan Product QR Code
              </button>
            )}

            {/* Scanned success badge */}
            {scannedInfo && (
              <div className="qr-scanned-badge">
                ✅ Scanned: <strong>{scannedInfo}</strong> — review and fill remaining fields
              </div>
            )}

            {/* Type */}
            <div className="form-group">
              <label>Type</label>
              <div className="type-buttons">
                {TYPES.map((type) => (
                  <button
                    key={type}
                    type="button"
                    className={`type-btn ${form.type === type ? "active" : ""}`}
                    onClick={() => handleChange("type", type)}
                  >
                    {typeLabels[type]}
                  </button>
                ))}
              </div>
            </div>

            {/* Name */}
            <div className="form-group">
              <label>Product Name *</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => handleChange("name", e.target.value)}
                placeholder="e.g. Urea, Chlorpyrifos"
                className={errors.name ? "input-error" : ""}
              />
              {errors.name && <span className="error-msg">{errors.name}</span>}
            </div>

            {/* Brand */}
            <div className="form-group">
              <label>Brand / Company</label>
              <input
                type="text"
                value={form.brand}
                onChange={(e) => handleChange("brand", e.target.value)}
                placeholder="e.g. IFFCO, Bayer"
              />
            </div>

            {/* Quantity + Unit */}
            <div className="form-row">
              <div className="form-group" style={{ flex: 2 }}>
                <label>Quantity *</label>
                <input
                  type="number"
                  value={form.quantity}
                  onChange={(e) => handleChange("quantity", e.target.value)}
                  placeholder="e.g. 50"
                  min="0" step="0.1"
                  className={errors.quantity ? "input-error" : ""}
                />
                {errors.quantity && <span className="error-msg">{errors.quantity}</span>}
              </div>
              <div className="form-group" style={{ flex: 1 }}>
                <label>Unit</label>
                <select value={form.unit} onChange={(e) => handleChange("unit", e.target.value)}>
                  {UNITS.map((u) => <option key={u} value={u}>{u}</option>)}
                </select>
              </div>
            </div>

            {/* Used For */}
            <div className="form-group">
              <label>Used For (Crop / Purpose)</label>
              <input
                type="text"
                value={form.usedFor}
                onChange={(e) => handleChange("usedFor", e.target.value)}
                placeholder="e.g. Rice, Cotton, All crops"
              />
            </div>

            {/* Low Stock Alert */}
            <div className="form-group">
              <label>Low Stock Alert (below this quantity)</label>
              <input
                type="number"
                value={form.lowStockAlert}
                onChange={(e) => handleChange("lowStockAlert", e.target.value)}
                min="0" step="1"
              />
            </div>

            {/* Notes */}
            <div className="form-group">
              <label>Notes</label>
              <textarea
                value={form.notes}
                onChange={(e) => handleChange("notes", e.target.value)}
                rows={2}
                placeholder="Dosage instructions, expiry, etc."
              />
            </div>

            <div className="modal-actions">
              <button type="button" className="btn-secondary" onClick={onClose}>{t("cancel")}</button>
              <button type="submit" className="btn-primary">{t("save")}</button>
            </div>
          </form>
        </div>
      </div>

      {/* QR Scanner overlay */}
      {showScanner && (
        <QRScanner
          onScan={handleQRScan}
          onClose={() => setShowScanner(false)}
        />
      )}
    </>
  );
};

export default AddInventoryModal;
