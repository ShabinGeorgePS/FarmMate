import React, { useState } from "react";
import useTaskStore from "../store/taskStore";
import useWorkerStore from "../store/workerStore";
import useFieldStore from "../store/fieldStore";
import { useTranslation } from "../i18n/translations";

const TODAY = new Date().toISOString().split("T")[0];
const JOB_TYPES = ["Spraying","Ploughing","Planting","Watering","Harvesting","Weeding","Fertilizing","Pest Control","Other"];

const AddTaskModal = ({ isOpen, onClose, workers, fields, onAdd, language }) => {
  const { t } = useTranslation(language);
  const [form, setForm] = useState({ title: "", jobType: "Spraying", fieldId: "", assignedTo: [], date: TODAY, notes: "" });
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) { setError("Task title is required"); return; }
    if (!form.fieldId) { setError("Please select a field"); return; }
    if (form.assignedTo.length === 0) { setError("Assign to at least one worker"); return; }
    onAdd(form);
    setForm({ title: "", jobType: "Spraying", fieldId: "", assignedTo: [], date: TODAY, notes: "" });
    setError(""); onClose();
  };

  const toggleWorker = (id) =>
    setForm((prev) => ({
      ...prev,
      assignedTo: prev.assignedTo.includes(id) ? prev.assignedTo.filter((w) => w !== id) : [...prev.assignedTo, id],
    }));

  if (!isOpen) return null;
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-container" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header"><h2>📋 Add Task</h2><button className="modal-close" onClick={onClose}>X</button></div>
        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-group"><label>Task Title *</label><input type="text" value={form.title} onChange={(e) => setForm({...form, title: e.target.value})} placeholder="e.g. Spray pesticide on North Field" /></div>
          <div className="form-group"><label>Job Type</label><select value={form.jobType} onChange={(e) => setForm({...form, jobType: e.target.value})}>{JOB_TYPES.map((j) => <option key={j}>{j}</option>)}</select></div>
          <div className="form-group"><label>Field *</label><select value={form.fieldId} onChange={(e) => setForm({...form, fieldId: e.target.value})}><option value="">Select a field...</option>{fields.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}</select></div>
          <div className="form-group">
            <label>Assign To *</label>
            <div style={{display:"flex",flexWrap:"wrap",gap:8}}>
              {workers.map((w) => <button key={w.id} type="button" className={`type-btn ${form.assignedTo.includes(w.id) ? "active" : ""}`} onClick={() => toggleWorker(w.id)}>👷 {w.name}</button>)}
              {workers.length === 0 && <p style={{fontSize:13,color:"var(--gray-500)"}}>No workers added yet.</p>}
            </div>
          </div>
          <div className="form-group"><label>Date</label><input type="date" value={form.date} onChange={(e) => setForm({...form, date: e.target.value})} /></div>
          <div className="form-group"><label>Notes</label><textarea value={form.notes} onChange={(e) => setForm({...form, notes: e.target.value})} rows={2} placeholder="Any specific instructions..." /></div>
          {error && <p className="error-msg" style={{marginBottom:10}}>{error}</p>}
          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>{t("cancel")}</button>
            <button type="submit" className="btn-primary">{t("save")}</button>
          </div>
        </form>
      </div>
    </div>
  );
};

const TaskCard = ({ task, workers, fields, onStatusChange, onDelete, onReassign, absentIds }) => {
  const assignedWorkers = workers.filter((w) => task.assignedTo?.includes(w.id));
  const field = fields.find((f) => f.id === task.fieldId);
  const hasAbsent = task.assignedTo?.some((id) => absentIds.includes(id));
  const presentWorkers = workers.filter((w) => !absentIds.includes(w.id));
  return (
    <div className={`task-card task-card--${task.status.replace(" ","")}`}>
      <p className="task-card__title">{task.title}</p>
      <div className="task-card__meta">
        <span>🔧 {task.jobType}</span>
        {field && <span>🗺️ {field.name}</span>}
        <span>👷 {assignedWorkers.map((w) => w.name).join(", ") || "Unassigned"}</span>
        {task.date && <span>📅 {new Date(task.date).toLocaleDateString()}</span>}
        {task.reassigned && <span style={{color:"#e65100"}}>🔄 Reassigned</span>}
      </div>
      {hasAbsent && task.status !== "done" && <div style={{fontSize:12,color:"#e65100",marginBottom:8,fontWeight:600}}>⚠️ Some workers absent today</div>}
      <div className="task-card__actions">
        {task.status === "pending" && <button className="task-status-btn" onClick={() => onStatusChange(task.id,"inprogress")}>▶ Start</button>}
        {task.status === "inprogress" && <button className="task-status-btn" style={{color:"var(--green-primary)"}} onClick={() => onStatusChange(task.id,"done")}>✅ Done</button>}
        {hasAbsent && task.status !== "done" && presentWorkers.length > 0 && (
          <button className="task-status-btn" style={{color:"#1565c0"}} onClick={() => onReassign(task.id, presentWorkers.map((w) => w.id))}>🔄 Reassign</button>
        )}
        <button className="task-delete-btn" onClick={() => onDelete(task.id)}>🗑️</button>
      </div>
    </div>
  );
};

const TasksPage = () => {
  const { tasks, addTask, updateTaskStatus, deleteTask, reassignTask, getTasksNeedingReassignment } = useTaskStore();
  const { workers, getAbsentWorkers } = useWorkerStore();
  const { fields, language } = useFieldStore();
  const { t } = useTranslation(language);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(null), 3000); };
  const absentWorkers = getAbsentWorkers(TODAY);
  const absentIds = absentWorkers.map((w) => w.id);
  const tasksNeedingReassignment = getTasksNeedingReassignment(absentIds);
  const columns = [
    { key: "pending",    label: "📋 Pending",    tasks: tasks.filter((t) => t.status === "pending") },
    { key: "inprogress", label: "⚡ In Progress", tasks: tasks.filter((t) => t.status === "inprogress") },
    { key: "done",       label: "✅ Done",         tasks: tasks.filter((t) => t.status === "done") },
  ];
  const handleReassignAll = () => {
    const presentWorkers = workers.filter((w) => !absentIds.includes(w.id));
    if (presentWorkers.length === 0) { showToast("No present workers to reassign to!"); return; }
    tasksNeedingReassignment.forEach((task) => reassignTask(task.id, presentWorkers.map((w) => w.id)));
    showToast(tasksNeedingReassignment.length + " task(s) reassigned to present workers.");
  };
  return (
    <div className="page-container">
      <div className="page-header">
        <div><h1 className="page-title">{t("tasks")}</h1><p className="page-subtitle">{tasks.length} total tasks</p></div>
        <button className="btn-primary btn-add" onClick={() => setIsModalOpen(true)}>+ Add Task</button>
      </div>
      {tasksNeedingReassignment.length > 0 && (
        <div className="reassign-banner">
          <div className="reassign-banner__icon">⚠️</div>
          <div className="reassign-banner__text">
            <div className="reassign-banner__title">{absentWorkers.length} worker(s) absent — {tasksNeedingReassignment.length} task(s) affected</div>
            <div>Absent: {absentWorkers.map((w) => w.name).join(", ")}</div>
            <button className="reassign-banner__btn" onClick={handleReassignAll}>🔄 Auto-Reassign All to Present Workers</button>
          </div>
        </div>
      )}
      {tasks.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state__icon">📋</div>
          <p className="empty-state__text">No tasks yet.</p>
          <p className="empty-state__sub">Add daily jobs for your workers across your fields.</p>
          <button className="btn-primary" onClick={() => setIsModalOpen(true)}>+ Add Task</button>
        </div>
      ) : (
        <div className="tasks-columns">
          {columns.map((col) => (
            <div key={col.key} className="task-column">
              <div className="task-column-header"><span className="task-column-title">{col.label}</span><span className="task-column-count">{col.tasks.length}</span></div>
              {col.tasks.length === 0 && <p style={{fontSize:12,color:"var(--gray-400)",textAlign:"center",padding:"16px 0"}}>No tasks here</p>}
              {col.tasks.map((task) => (
                <TaskCard key={task.id} task={task} workers={workers} fields={fields} onStatusChange={updateTaskStatus} onDelete={deleteTask} onReassign={reassignTask} absentIds={absentIds} />
              ))}
            </div>
          ))}
        </div>
      )}
      <AddTaskModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} workers={workers} fields={fields} onAdd={(task) => { addTask(task); showToast("Task added!"); }} language={language} />
      {toast && <div className="toast toast--success">✅ {toast}</div>}
    </div>
  );
};

export default TasksPage;
