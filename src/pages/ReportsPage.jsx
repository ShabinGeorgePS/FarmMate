import React, { useState } from "react";
import useFieldStore from "../store/fieldStore";
import useWorkerStore from "../store/workerStore";
import useInventoryStore from "../store/inventoryStore";
import useTaskStore from "../store/taskStore";
import { useTranslation } from "../i18n/translations";

const ReportsPage = () => {
  const { fields, language } = useFieldStore();
  const { workers, attendance } = useWorkerStore();
  const { items } = useInventoryStore();
  const { tasks } = useTaskStore();
  const { t } = useTranslation(language);
  const [downloading, setDownloading] = useState(false);

  // Stats
  const totalArea = fields.reduce((s, f) => s + parseFloat(f.areaSize || 0), 0).toFixed(1);
  const activeFields = fields.filter(f => f.status === "active").length;
  const doneTasks = tasks.filter(t => t.status === "done").length;
  const pendingTasks = tasks.filter(t => t.status !== "done").length;
  const lowStock = items.filter(i => parseFloat(i.quantity) <= parseFloat(i.lowStockAlert || 10));
  const totalUsage = items.reduce((s, i) => s + (i.usageLog?.length || 0), 0);

  // Attendance summary for last 7 days
  const last7 = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - i);
    return d.toISOString().split("T")[0];
  }).reverse();

  const attendanceSummary = last7.map(date => {
    const rec = attendance[date] || {};
    const present = workers.filter(w => rec[w.id] !== "absent").length;
    return { date, present, absent: workers.length - present };
  });

  // Generate HTML report content
  const generateReportHTML = () => {
    const today = new Date().toLocaleDateString("en-IN", { dateStyle: "full" });
    return `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8"/>
<title>FarmMate Report - ${today}</title>
<style>
  body { font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto; padding: 30px; color: #333; }
  h1 { color: #1b5e20; border-bottom: 3px solid #4caf50; padding-bottom: 10px; }
  h2 { color: #2e7d32; margin-top: 28px; }
  .grid { display: grid; grid-template-columns: repeat(4,1fr); gap: 12px; margin: 16px 0; }
  .stat { background: #f1f8e9; border-radius: 8px; padding: 14px; text-align: center; }
  .stat-val { font-size: 28px; font-weight: bold; color: #1b5e20; }
  .stat-label { font-size: 12px; color: #666; }
  table { width: 100%; border-collapse: collapse; margin: 12px 0; }
  th { background: #2e7d32; color: white; padding: 10px; text-align: left; font-size: 13px; }
  td { padding: 9px 10px; border-bottom: 1px solid #e8f5e9; font-size: 13px; }
  tr:nth-child(even) td { background: #f9fbe7; }
  .badge { display: inline-block; padding: 2px 8px; border-radius: 10px; font-size: 11px; font-weight: bold; }
  .active { background: #e8f5e9; color: #1b5e20; }
  .done { background: #e8f5e9; color: #1b5e20; }
  .pending { background: #fff3e0; color: #e65100; }
  .low { background: #ffebee; color: #c62828; }
  footer { margin-top: 40px; text-align: center; color: #aaa; font-size: 12px; border-top: 1px solid #eee; padding-top: 16px; }
</style>
</head>
<body>
<h1>🌾 FarmMate — Farm Report</h1>
<p style="color:#666;font-size:14px">Generated: ${today}</p>

<h2>📊 Summary</h2>
<div class="grid">
  <div class="stat"><div class="stat-val">${fields.length}</div><div class="stat-label">Total Fields</div></div>
  <div class="stat"><div class="stat-val">${totalArea}</div><div class="stat-label">Total Acres</div></div>
  <div class="stat"><div class="stat-val">${workers.length}</div><div class="stat-label">Workers</div></div>
  <div class="stat"><div class="stat-val">${doneTasks}</div><div class="stat-label">Tasks Done</div></div>
</div>

<h2>🗺️ Fields</h2>
<table>
  <tr><th>Field Name</th><th>Crop</th><th>Area (acres)</th><th>Season</th><th>Status</th></tr>
  ${fields.map(f => `<tr><td>${f.name}</td><td>${f.cropType}</td><td>${f.areaSize}</td><td>${f.season}</td><td><span class="badge ${f.status}">${f.status}</span></td></tr>`).join("") || "<tr><td colspan=5>No fields added</td></tr>"}
</table>

<h2>👷 Workers</h2>
<table>
  <tr><th>Name</th><th>Role</th><th>Phone</th><th>Daily Wage</th></tr>
  ${workers.map(w => `<tr><td>${w.name}</td><td>${w.role}</td><td>${w.phone || "-"}</td><td>₹${w.dailyWage || "-"}</td></tr>`).join("") || "<tr><td colspan=4>No workers added</td></tr>"}
</table>

<h2>📅 Attendance (Last 7 Days)</h2>
<table>
  <tr><th>Date</th><th>Present</th><th>Absent</th><th>Total</th></tr>
  ${attendanceSummary.map(a => `<tr><td>${a.date}</td><td style="color:#2e7d32;font-weight:bold">${a.present}</td><td style="color:#c62828">${a.absent}</td><td>${workers.length}</td></tr>`).join("")}
</table>

<h2>📋 Tasks</h2>
<table>
  <tr><th>Task</th><th>Job Type</th><th>Date</th><th>Status</th></tr>
  ${tasks.map(tk => `<tr><td>${tk.title}</td><td>${tk.jobType}</td><td>${tk.date || "-"}</td><td><span class="badge ${tk.status === "done" ? "done" : "pending"}">${tk.status}</span></td></tr>`).join("") || "<tr><td colspan=4>No tasks added</td></tr>"}
</table>

<h2>🧪 Inventory</h2>
<table>
  <tr><th>Product</th><th>Type</th><th>Stock</th><th>Unit</th><th>Used For</th></tr>
  ${items.map(i => `<tr><td>${i.name}${parseFloat(i.quantity) <= parseFloat(i.lowStockAlert||10) ? ' <span class="badge low">Low</span>' : ""}</td><td>${i.type}</td><td>${i.quantity}</td><td>${i.unit}</td><td>${i.usedFor || "-"}</td></tr>`).join("") || "<tr><td colspan=5>No inventory added</td></tr>"}
</table>

<footer>FarmMate — AI-powered Farm Management &nbsp;|&nbsp; Report generated automatically</footer>
</body>
</html>`;
  };

  const downloadReport = () => {
    setDownloading(true);
    setTimeout(() => {
      const html = generateReportHTML();
      const blob = new Blob([html], { type: "text/html" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `FarmMate-Report-${new Date().toISOString().split("T")[0]}.html`;
      a.click();
      URL.revokeObjectURL(url);
      setDownloading(false);
    }, 600);
  };

  const StatCard = ({ icon, label, value, color }) => (
    <div style={{ background:"white", borderRadius:14, padding:20, boxShadow:"var(--shadow)", borderTop:`4px solid ${color}` }}>
      <div style={{ fontSize:26, marginBottom:8 }}>{icon}</div>
      <div style={{ fontFamily:"'Baloo 2',cursive", fontSize:28, fontWeight:800 }}>{value}</div>
      <div style={{ fontSize:12, color:"var(--gray-500)", marginTop:2 }}>{label}</div>
    </div>
  );

  return (
    <div className="page-container">
      <div className="page-header">
        <div><h1 className="page-title">📊 Reports</h1><p className="page-subtitle">Farm overview & export</p></div>
        <button className="btn-primary" onClick={downloadReport} disabled={downloading}>
          {downloading ? "⏳ Generating..." : "⬇️ Download Report"}
        </button>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:14, marginBottom:24 }}>
        <StatCard icon="🗺️" label="Total Fields" value={fields.length} color="#4caf50" />
        <StatCard icon="📐" label="Total Acres" value={totalArea} color="#2196f3" />
        <StatCard icon="✅" label="Tasks Done" value={doneTasks} color="#4caf50" />
        <StatCard icon="⏳" label="Tasks Pending" value={pendingTasks} color="#ff9800" />
      </div>

      {/* Attendance chart */}
      <h2 className="section-title">📅 Attendance — Last 7 Days</h2>
      <div style={{ background:"white", borderRadius:16, padding:20, boxShadow:"var(--shadow)", marginBottom:20 }}>
        {workers.length === 0 ? (
          <p style={{ color:"var(--gray-500)", textAlign:"center", padding:20 }}>No workers added yet.</p>
        ) : (
          <div style={{ display:"flex", gap:8, alignItems:"flex-end", height:120 }}>
            {attendanceSummary.map(({ date, present }) => {
              const pct = workers.length ? (present / workers.length) * 100 : 0;
              return (
                <div key={date} style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", gap:4 }}>
                  <div style={{ fontSize:11, color:"var(--gray-600)", fontWeight:600 }}>{present}/{workers.length}</div>
                  <div style={{ width:"100%", background:"var(--gray-100)", borderRadius:6, height:80, display:"flex", alignItems:"flex-end" }}>
                    <div style={{ width:"100%", background: pct > 75 ? "#4caf50" : pct > 40 ? "#ff9800" : "#f44336", borderRadius:6, height:`${Math.max(pct,8)}%`, transition:"height 0.4s" }} />
                  </div>
                  <div style={{ fontSize:10, color:"var(--gray-500)" }}>{new Date(date).toLocaleDateString(undefined,{weekday:"short"})}</div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Low stock */}
      {lowStock.length > 0 && (
        <>
          <h2 className="section-title">⚠️ Low Stock Alert</h2>
          <div style={{ background:"white", borderRadius:16, padding:16, boxShadow:"var(--shadow)", marginBottom:20 }}>
            {lowStock.map(i => (
              <div key={i.id} style={{ display:"flex", justifyContent:"space-between", padding:"10px 0", borderBottom:"1px solid var(--gray-100)" }}>
                <span style={{ fontWeight:600 }}>{i.name}</span>
                <span style={{ color: parseFloat(i.quantity) === 0 ? "var(--red)" : "#e65100", fontWeight:700 }}>
                  {parseFloat(i.quantity) === 0 ? "⛔ Out of Stock" : `⚠️ ${i.quantity} ${i.unit} left`}
                </span>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Inventory usage */}
      <h2 className="section-title">🧪 Inventory Summary</h2>
      <div style={{ background:"white", borderRadius:16, overflow:"hidden", boxShadow:"var(--shadow)" }}>
        {items.length === 0 ? (
          <p style={{ color:"var(--gray-500)", textAlign:"center", padding:24 }}>No inventory items yet.</p>
        ) : items.map((item, idx) => (
          <div key={item.id} style={{ display:"flex", alignItems:"center", gap:14, padding:"12px 18px", borderBottom: idx < items.length-1 ? "1px solid var(--gray-100)" : "none" }}>
            <span style={{ fontSize:20 }}>🧪</span>
            <div style={{ flex:1 }}>
              <p style={{ fontWeight:600, margin:0 }}>{item.name}</p>
              <p style={{ fontSize:12, color:"var(--gray-500)", margin:0 }}>{item.type} · used {item.usageLog?.length || 0} times</p>
            </div>
            <span style={{ fontWeight:700, color: parseFloat(item.quantity) <= parseFloat(item.lowStockAlert||10) ? "var(--red)" : "var(--green-primary)" }}>
              {item.quantity} {item.unit}
            </span>
          </div>
        ))}
      </div>

      <div style={{ marginTop:24, background:"#e8f5e9", borderRadius:12, padding:"14px 18px", fontSize:13, color:"#2e7d32" }}>
        💡 Click <strong>Download Report</strong> to export a full HTML report — open it in any browser or print as PDF.
      </div>
    </div>
  );
};

export default ReportsPage;
