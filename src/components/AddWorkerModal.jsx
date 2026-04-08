import React, { useState, useEffect } from "react";
import useWorkerStore from "../store/workerStore";
import { useTranslation } from "../i18n/translations";
import useFieldStore from "../store/fieldStore";

const ROLES = ["sprayer", "planter", "irrigator", "harvester", "plougher", "supervisor", "general"];

const defaultForm = {
  name: "",
  phone: "",
  role: "general",
  dailyWage: "",
  notes: "",
};

const AddWorkerModal = ({ isOpen, onClose, editingWorker, onSuccess, language }) => {
  const { addWorker, updateWorker } = useWorkerStore();
  const { t } = useTranslation(language);
  const [form, setForm] = useState(defaultForm);
  const [errors, setErrors] = useState({});

  const roleLabels = {
    sprayer: "Sprayer", planter: "Planter", irrigator: "Irrigator",
    harvester: "Harvester", plougher: "Plougher", supervisor: "Supervisor", general: "General Worker",
  };

  useEffect(() => {
    if (editingWorker) {
      setForm({
        name: editingWorker.name || "",
        phone: editingWorker.phone || "",
        role: editingWorker.role || "general",
        dailyWage: editingWorker.dailyWage || "",
        notes: editingWorker.notes || "",
      });
    } else {
      setForm(defaultForm);
    }
    setErrors({});
  }, [editingWorker, isOpen]);

  const validate = () => {
    const newErrors = {};
    if (!form.name.trim()) newErrors.name = "Worker name is required";
    if (form.dailyWage && (isNaN(form.dailyWage) || parseFloat(form.dailyWage) < 0))
      newErrors.dailyWage = "Enter a valid wage";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    if (editingWorker) {
      updateWorker(editingWorker.id, form);
      onSuccess?.("Worker updated successfully!");
    } else {
      addWorker(form);
      onSuccess?.("Worker added successfully!");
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
          <h2>{editingWorker ? "Edit Worker" : "Add Worker"} 👷</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          {/* Name */}
          <div className="form-group">
            <label>Worker Name *</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => handleChange("name", e.target.value)}
              placeholder="e.g. Ravi Kumar"
              className={errors.name ? "input-error" : ""}
            />
            {errors.name && <span className="error-msg">{errors.name}</span>}
          </div>

          {/* Phone */}
          <div className="form-group">
            <label>Phone Number</label>
            <input
              type="tel"
              value={form.phone}
              onChange={(e) => handleChange("phone", e.target.value)}
              placeholder="e.g. 9876543210"
            />
          </div>

          {/* Role */}
          <div className="form-group">
            <label>Role</label>
            <select value={form.role} onChange={(e) => handleChange("role", e.target.value)}>
              {ROLES.map((r) => (
                <option key={r} value={r}>{roleLabels[r]}</option>
              ))}
            </select>
          </div>

          {/* Daily Wage */}
          <div className="form-group">
            <label>Daily Wage (₹)</label>
            <input
              type="number"
              value={form.dailyWage}
              onChange={(e) => handleChange("dailyWage", e.target.value)}
              placeholder="e.g. 500"
              min="0"
              className={errors.dailyWage ? "input-error" : ""}
            />
            {errors.dailyWage && <span className="error-msg">{errors.dailyWage}</span>}
          </div>

          {/* Notes */}
          <div className="form-group">
            <label>Notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => handleChange("notes", e.target.value)}
              rows={2}
              placeholder="Optional notes..."
            />
          </div>

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>{t("cancel")}</button>
            <button type="submit" className="btn-primary">{t("save")}</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddWorkerModal;
