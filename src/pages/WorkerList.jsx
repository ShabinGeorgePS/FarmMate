import React, { useState } from "react";
import useWorkerStore from "../store/workerStore";
import { useTranslation } from "../i18n/translations";
import useFieldStore from "../store/fieldStore";
import AddWorkerModal from "../components/AddWorkerModal";

const TODAY = new Date().toISOString().split("T")[0];

const roleColors = {
  sprayer: "#1565c0", planter: "#2e7d32", irrigator: "#00838f",
  harvester: "#e65100", plougher: "#6a1b9a", supervisor: "#c62828", general: "#546e7a",
};

const roleLabels = {
  sprayer: "Sprayer 💧", planter: "Planter 🌱", irrigator: "Irrigator 🚿",
  harvester: "Harvester 🌾", plougher: "Plougher 🚜", supervisor: "Supervisor 📋", general: "General Worker 👷",
};

const WorkerCard = ({ worker, attendance, onMark, onEdit, onDelete, language }) => {
  const { t } = useTranslation(language);
  const status = attendance[worker.id];
  const isPresent = status === "present";
  const isAbsent = status === "absent";
  const isUnmarked = !status;
  const color = roleColors[worker.role] || "#546e7a";

  return (
    <div className={`worker-card ${isAbsent ? "worker-card--absent" : ""}`}>
      <div className="worker-card__header">
        <div className="worker-avatar" style={{ background: color }}>
          {worker.name.charAt(0).toUpperCase()}
        </div>
        <div className="worker-info">
          <h3 className="worker-name">{worker.name}</h3>
          <span className="worker-role" style={{ color }}>
            {roleLabels[worker.role] || worker.role}
          </span>
        </div>
        <div className="worker-card__menu">
          <button className="icon-btn" onClick={() => onEdit(worker)} title="Edit">✏️</button>
          <button className="icon-btn icon-btn--danger" onClick={() => onDelete(worker)} title="Delete">🗑️</button>
        </div>
      </div>

      <div className="worker-details">
        {worker.phone && (
          <span className="worker-detail-chip">📞 {worker.phone}</span>
        )}
        {worker.dailyWage && (
          <span className="worker-detail-chip">💰 ₹{worker.dailyWage}/day</span>
        )}
      </div>

      {/* Attendance Toggle */}
      <div className="attendance-row">
        <span className="attendance-label">Today's Attendance:</span>
        <div className="attendance-buttons">
          <button
            className={`att-btn att-btn--present ${isPresent ? "active" : ""}`}
            onClick={() => onMark(worker.id, "present")}
          >
            ✅ Present
          </button>
          <button
            className={`att-btn att-btn--absent ${isAbsent ? "active" : ""}`}
            onClick={() => onMark(worker.id, "absent")}
          >
            ❌ Absent
          </button>
        </div>
        {isUnmarked && <span className="att-unmarked">Not marked yet</span>}
      </div>
    </div>
  );
};

const WorkerList = () => {
  const { workers, markAttendance, getAttendanceForDate, getPresentWorkers, getAbsentWorkers, deleteWorker } = useWorkerStore();
  const { language } = useFieldStore();
  const { t } = useTranslation(language);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingWorker, setEditingWorker] = useState(null);
  const [toast, setToast] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterRole, setFilterRole] = useState("all");

  const todayAttendance = getAttendanceForDate(TODAY);
  const presentCount = getPresentWorkers(TODAY).length;
  const absentCount = getAbsentWorkers(TODAY).length;
  const unmarkedCount = workers.length - Object.keys(todayAttendance).length;

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleMark = (workerId, status) => {
    markAttendance(workerId, status, TODAY);
  };

  const handleEdit = (worker) => {
    setEditingWorker(worker);
    setIsModalOpen(true);
  };

  const handleAdd = () => {
    setEditingWorker(null);
    setIsModalOpen(true);
  };

  const handleDeleteConfirm = () => {
    if (confirmDelete) {
      deleteWorker(confirmDelete.id);
      showToast("Worker removed.");
      setConfirmDelete(null);
    }
  };

  const roles = ["all", ...new Set(workers.map((w) => w.role))];

  const filteredWorkers = workers.filter((w) => {
    const matchesSearch = w.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = filterRole === "all" || w.role === filterRole;
    return matchesSearch && matchesRole;
  });

  return (
    <div className="page-container">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">{t("workers")}</h1>
          <p className="page-subtitle">{workers.length} workers registered</p>
        </div>
        <button className="btn-primary btn-add" onClick={handleAdd}>
          + Add Worker
        </button>
      </div>

      {/* Today's Summary */}
      {workers.length > 0 && (
        <div className="attendance-summary">
          <div className="att-summary-card att-summary-card--present">
            <span className="att-summary-icon">✅</span>
            <span className="att-summary-count">{presentCount}</span>
            <span className="att-summary-label">Present</span>
          </div>
          <div className="att-summary-card att-summary-card--absent">
            <span className="att-summary-icon">❌</span>
            <span className="att-summary-count">{absentCount}</span>
            <span className="att-summary-label">Absent</span>
          </div>
          <div className="att-summary-card att-summary-card--unmarked">
            <span className="att-summary-icon">⏳</span>
            <span className="att-summary-count">{unmarkedCount}</span>
            <span className="att-summary-label">Not Marked</span>
          </div>
          <div className="att-summary-card att-summary-card--total">
            <span className="att-summary-icon">👷</span>
            <span className="att-summary-count">{workers.length}</span>
            <span className="att-summary-label">Total</span>
          </div>
        </div>
      )}

      {/* Search & Filter */}
      <div className="field-controls">
        <input
          type="text"
          className="search-input"
          placeholder="🔍 Search workers..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        <div className="filter-tabs">
          {roles.map((role) => (
            <button
              key={role}
              className={`filter-tab ${filterRole === role ? "active" : ""}`}
              onClick={() => setFilterRole(role)}
            >
              {role === "all" ? "All" : roleLabels[role] || role}
            </button>
          ))}
        </div>
      </div>

      {/* Worker Grid */}
      {filteredWorkers.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state__icon">👷</div>
          <p className="empty-state__text">No workers added yet.</p>
          <p className="empty-state__sub">Add your farm workers to manage attendance and tasks.</p>
          <button className="btn-primary" onClick={handleAdd}>+ Add Worker</button>
        </div>
      ) : (
        <div className="workers-grid">
          {filteredWorkers.map((worker) => (
            <WorkerCard
              key={worker.id}
              worker={worker}
              attendance={todayAttendance}
              onMark={handleMark}
              onEdit={handleEdit}
              onDelete={setConfirmDelete}
              language={language}
            />
          ))}
        </div>
      )}

      {/* Modal */}
      <AddWorkerModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        editingWorker={editingWorker}
        onSuccess={showToast}
        language={language}
      />

      {/* Delete Confirm */}
      {confirmDelete && (
        <div className="modal-overlay">
          <div className="confirm-dialog">
            <p className="confirm-msg">Remove this worker?</p>
            <p className="confirm-field-name">"{confirmDelete.name}"</p>
            <div className="confirm-actions">
              <button className="btn-secondary" onClick={() => setConfirmDelete(null)}>{t("cancel")}</button>
              <button className="btn-danger" onClick={handleDeleteConfirm}>{t("delete")}</button>
            </div>
          </div>
        </div>
      )}

      {toast && <div className={`toast toast--${toast.type}`}>✅ {toast.message}</div>}
    </div>
  );
};

export default WorkerList;
