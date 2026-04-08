import React, { useState } from "react";
import useFieldStore from "../store/fieldStore";
import { useTranslation } from "../i18n/translations";
import FieldCard from "../components/FieldCard";
import AddFieldModal from "../components/AddFieldModal";

const FieldList = () => {
  const { fields, language, deleteField } = useFieldStore();
  const { t } = useTranslation(language);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingField, setEditingField] = useState(null);
  const [toast, setToast] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleAddField = () => {
    setEditingField(null);
    setIsModalOpen(true);
  };

  const handleEditField = (field) => {
    setEditingField(field);
    setIsModalOpen(true);
  };

  const handleDeleteRequest = (field) => {
    setConfirmDelete(field);
  };

  const handleDeleteConfirm = () => {
    if (confirmDelete) {
      deleteField(confirmDelete.id);
      showToast(t("fieldDeleted"));
      setConfirmDelete(null);
    }
  };

  const filteredFields = fields.filter((f) => {
    const matchesSearch =
      f.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.cropType.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = filterStatus === "all" || f.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="page-container">
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">{t("fields")}</h1>
          <p className="page-subtitle">
            {fields.length} {t("totalFields").toLowerCase()}
          </p>
        </div>
        <button className="btn-primary btn-add" onClick={handleAddField}>
          + {t("addField")}
        </button>
      </div>

      {/* Search & Filter */}
      <div className="field-controls">
        <input
          type="text"
          className="search-input"
          placeholder="🔍 Search fields..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        <div className="filter-tabs">
          {["all", "active", "harvested", "fallow"].map((status) => (
            <button
              key={status}
              className={`filter-tab ${filterStatus === status ? "active" : ""}`}
              onClick={() => setFilterStatus(status)}
            >
              {status === "all" ? "All" : t(status)}
            </button>
          ))}
        </div>
      </div>

      {/* Fields Grid */}
      {filteredFields.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state__icon">🌾</div>
          <p className="empty-state__text">{t("noFields")}</p>
          <p className="empty-state__sub">{t("addFirstField")}</p>
          <button className="btn-primary" onClick={handleAddField}>
            + {t("addField")}
          </button>
        </div>
      ) : (
        <div className="fields-grid">
          {filteredFields.map((field) => (
            <FieldCard
              key={field.id}
              field={field}
              onEdit={handleEditField}
              onDelete={handleDeleteRequest}
              language={language}
            />
          ))}
        </div>
      )}

      {/* Add / Edit Modal */}
      <AddFieldModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        editingField={editingField}
        onSuccess={showToast}
      />

      {/* Delete Confirmation */}
      {confirmDelete && (
        <div className="modal-overlay">
          <div className="confirm-dialog">
            <p className="confirm-msg">{t("confirmDelete")}</p>
            <p className="confirm-field-name">"{confirmDelete.name}"</p>
            <div className="confirm-actions">
              <button
                className="btn-secondary"
                onClick={() => setConfirmDelete(null)}
              >
                {t("cancel")}
              </button>
              <button className="btn-danger" onClick={handleDeleteConfirm}>
                {t("delete")}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div className={`toast toast--${toast.type}`}>
          ✅ {toast.message}
        </div>
      )}
    </div>
  );
};

export default FieldList;
