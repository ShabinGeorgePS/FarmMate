import React, { useState, useEffect } from "react";
import useFieldStore from "../store/fieldStore";
import { useTranslation } from "../i18n/translations";

const CROP_TYPES = [
  "rice", "wheat", "maize", "sugarcane", "cotton",
  "groundnut", "tomato", "onion", "chilli", "banana", "other",
];

const SEASONS = ["kharif", "rabi", "zaid", "perennial"];

const STATUS_OPTIONS = ["active", "harvested", "fallow"];

const defaultForm = {
  name: "",
  cropType: "rice",
  areaSize: "",
  season: "kharif",
  plantingDate: "",
  status: "active",
  notes: "",
};

const AddFieldModal = ({ isOpen, onClose, editingField, onSuccess }) => {
  const { language, addField, updateField } = useFieldStore();
  const { t } = useTranslation(language);
  const [form, setForm] = useState(defaultForm);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (editingField) {
      setForm({
        name: editingField.name || "",
        cropType: editingField.cropType || "rice",
        areaSize: editingField.areaSize || "",
        season: editingField.season || "kharif",
        plantingDate: editingField.plantingDate || "",
        status: editingField.status || "active",
        notes: editingField.notes || "",
      });
    } else {
      setForm(defaultForm);
    }
    setErrors({});
  }, [editingField, isOpen]);

  const validate = () => {
    const newErrors = {};
    if (!form.name.trim()) newErrors.name = "Field name is required";
    if (!form.areaSize || isNaN(form.areaSize) || parseFloat(form.areaSize) <= 0)
      newErrors.areaSize = "Valid area size is required";
    if (!form.plantingDate) newErrors.plantingDate = "Planting date is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    if (editingField) {
      updateField(editingField.id, form);
      onSuccess?.(t("fieldUpdated"));
    } else {
      addField(form);
      onSuccess?.(t("fieldAdded"));
    }
    onClose();
  };

  const handleChange = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: "" }));
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-container" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{editingField ? t("editField") : t("addField")}</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          {/* Field Name */}
          <div className="form-group">
            <label>{t("fieldName")} *</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => handleChange("name", e.target.value)}
              placeholder={t("fieldName")}
              className={errors.name ? "input-error" : ""}
            />
            {errors.name && <span className="error-msg">{errors.name}</span>}
          </div>

          {/* Crop Type */}
          <div className="form-group">
            <label>{t("cropType")}</label>
            <select
              value={form.cropType}
              onChange={(e) => handleChange("cropType", e.target.value)}
            >
              {CROP_TYPES.map((crop) => (
                <option key={crop} value={crop}>{t(crop)}</option>
              ))}
            </select>
          </div>

          {/* Area Size */}
          <div className="form-group">
            <label>{t("areaSizeAcres")} *</label>
            <input
              type="number"
              value={form.areaSize}
              onChange={(e) => handleChange("areaSize", e.target.value)}
              placeholder="e.g. 2.5"
              step="0.1"
              min="0"
              className={errors.areaSize ? "input-error" : ""}
            />
            {errors.areaSize && <span className="error-msg">{errors.areaSize}</span>}
          </div>

          {/* Season */}
          <div className="form-group">
            <label>{t("season")}</label>
            <select
              value={form.season}
              onChange={(e) => handleChange("season", e.target.value)}
            >
              {SEASONS.map((s) => (
                <option key={s} value={s}>{t(s)}</option>
              ))}
            </select>
          </div>

          {/* Planting Date */}
          <div className="form-group">
            <label>{t("plantingDate")} *</label>
            <input
              type="date"
              value={form.plantingDate}
              onChange={(e) => handleChange("plantingDate", e.target.value)}
              className={errors.plantingDate ? "input-error" : ""}
            />
            {errors.plantingDate && <span className="error-msg">{errors.plantingDate}</span>}
          </div>

          {/* Status */}
          <div className="form-group">
            <label>{t("status")}</label>
            <div className="status-buttons">
              {STATUS_OPTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  className={`status-btn status-btn--${s} ${form.status === s ? "active" : ""}`}
                  onClick={() => handleChange("status", s)}
                >
                  {t(s)}
                </button>
              ))}
            </div>
          </div>

          {/* Notes */}
          <div className="form-group">
            <label>Notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => handleChange("notes", e.target.value)}
              rows={3}
              placeholder="Optional notes about this field..."
            />
          </div>

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              {t("cancel")}
            </button>
            <button type="submit" className="btn-primary">
              {t("save")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddFieldModal;
