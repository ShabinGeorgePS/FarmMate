import React from "react";
import useFieldStore from "../store/fieldStore";
import { useTranslation } from "../i18n/translations";
import WeatherWidget from "../components/WeatherWidget";

const StatCard = ({ icon, label, value, color }) => (
  <div className="stat-card" style={{ borderTopColor: color }}>
    <div className="stat-icon" style={{ color }}>{icon}</div>
    <div className="stat-value">{value}</div>
    <div className="stat-label">{label}</div>
  </div>
);

const Dashboard = ({ onNavigate }) => {
  const { fields, language, farmerName, getTotalArea, getActiveFields } = useFieldStore();
  const { t } = useTranslation(language);

  const totalArea = getTotalArea().toFixed(1);
  const activeCount = getActiveFields().length;

  const recentFields = [...fields]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 3);

  const cropEmojis = {
    rice: "🌾", wheat: "🌿", maize: "🌽", sugarcane: "🎋",
    cotton: "☁️", groundnut: "🥜", tomato: "🍅", onion: "🧅",
    chilli: "🌶️", banana: "🍌", other: "🌱",
  };

  const quickActions = [
    { icon: "🗺️", label: t("fields"), key: "fields" },
    { icon: "👷", label: t("workers"), key: "workers" },
    { icon: "🧪", label: t("inventory"), key: "inventory" },
    { icon: "📋", label: t("tasks"), key: "tasks" },
    { icon: "📸", label: t("cropScan"), key: "cropScan" },
  ];

  return (
    <div className="page-container">
      {/* Welcome Header */}
      <div className="dashboard-hero">
        <div className="dashboard-hero__text">
          <p className="dashboard-welcome">{t("welcomeBack")},</p>
          <h1 className="dashboard-farmer-name">{farmerName} 👋</h1>
          <p className="dashboard-date">
            {new Date().toLocaleDateString(undefined, {
              weekday: "long", year: "numeric", month: "long", day: "numeric",
            })}
          </p>
        </div>
        <div className="dashboard-hero__art">🌾</div>
      </div>

      {/* Stats */}
      <h2 className="section-title">{t("todayOverview")}</h2>
      <div className="stats-grid">
        <StatCard
          icon="🗺️"
          label={t("totalFields")}
          value={fields.length}
          color="#4caf50"
        />
        <StatCard
          icon="📐"
          label={t("totalArea")}
          value={`${totalArea} ${t("acres")}`}
          color="#2196f3"
        />
        <StatCard
          icon="✅"
          label={t("activeFields")}
          value={activeCount}
          color="#ff9800"
        />
        <StatCard
          icon="👷"
          label={t("workers")}
          value="—"
          color="#9c27b0"
        />
      </div>

      {/* Quick Actions */}
      <h2 className="section-title">Quick Actions</h2>
      <div className="quick-actions">
        {quickActions.map((action) => (
          <button
            key={action.key}
            className="quick-action-btn"
            onClick={() => onNavigate?.(action.key)}
          >
            <span className="quick-action-icon">{action.icon}</span>
            <span className="quick-action-label">{action.label}</span>
          </button>
        ))}
      </div>

      {/* Recent Fields */}
      {recentFields.length > 0 && (
        <>
          <div className="section-header">
            <h2 className="section-title">{t("recentActivity")}</h2>
            <button
              className="view-all-btn"
              onClick={() => onNavigate?.("fields")}
            >
              {t("viewAll")} →
            </button>
          </div>
          <div className="recent-fields">
            {recentFields.map((field) => (
              <div key={field.id} className="recent-field-item">
                <span className="recent-field-icon">
                  {cropEmojis[field.cropType] || "🌱"}
                </span>
                <div className="recent-field-info">
                  <p className="recent-field-name">{field.name}</p>
                  <p className="recent-field-meta">
                    {t(field.cropType)} · {field.areaSize} {t("acres")}
                  </p>
                </div>
                <span
                  className={`recent-field-status recent-field-status--${field.status}`}
                >
                  {t(field.status)}
                </span>
              </div>
            ))}
          </div>
        </>
      )}

      <WeatherWidget compact />
      {fields.length === 0 && (
        <div className="empty-state">
          <div className="empty-state__icon">🌱</div>
          <p className="empty-state__text">{t("noFields")}</p>
          <p className="empty-state__sub">{t("addFirstField")}</p>
          <button
            className="btn-primary"
            onClick={() => onNavigate?.("fields")}
          >
            + {t("addField")}
          </button>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
