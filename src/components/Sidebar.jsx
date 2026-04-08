import React from "react";
import useFieldStore from "../store/fieldStore";
import { useTranslation, languageOptions } from "../i18n/translations";

const NAV_ITEMS = [
  { key: "dashboard", icon: "🏠" },
  { key: "fields", icon: "🗺️" },
  { key: "workers", icon: "👷" },
  { key: "inventory", icon: "🧪" },
  { key: "tasks", icon: "📋" },
  { key: "cropScan", icon: "📸" },
  { key: "settings", icon: "⚙️" },
];

const Sidebar = ({ activePage, onNavigate }) => {
  const { language, setLanguage, farmerName } = useFieldStore();
  const { t } = useTranslation(language);

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="sidebar-logo">
        <span className="sidebar-logo-icon">🌾</span>
        <span className="sidebar-logo-text">{t("appName")}</span>
      </div>

      {/* Farmer Profile */}
      <div className="sidebar-profile">
        <div className="sidebar-avatar">
          {farmerName?.charAt(0)?.toUpperCase() || "F"}
        </div>
        <div className="sidebar-profile-info">
          <p className="sidebar-profile-name">{farmerName}</p>
          <p className="sidebar-profile-role">Farmer</p>
        </div>
      </div>

      {/* Nav Items */}
      <nav className="sidebar-nav">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.key}
            className={`sidebar-nav-item ${activePage === item.key ? "active" : ""}`}
            onClick={() => onNavigate(item.key)}
          >
            <span className="sidebar-nav-icon">{item.icon}</span>
            <span className="sidebar-nav-label">{t(item.key)}</span>
          </button>
        ))}
      </nav>

      {/* Language Selector */}
      <div className="sidebar-lang">
        <label className="sidebar-lang-label">🌐 {t("language")}</label>
        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          className="sidebar-lang-select"
        >
          {languageOptions.map((opt) => (
            <option key={opt.code} value={opt.code}>
              {opt.nativeLabel}
            </option>
          ))}
        </select>
      </div>
    </aside>
  );
};

// Mobile Bottom Navigation
export const BottomNav = ({ activePage, onNavigate }) => {
  const { language } = useFieldStore();
  const { t } = useTranslation(language);

  const mobileItems = NAV_ITEMS.slice(0, 5);

  return (
    <nav className="bottom-nav">
      {mobileItems.map((item) => (
        <button
          key={item.key}
          className={`bottom-nav-item ${activePage === item.key ? "active" : ""}`}
          onClick={() => onNavigate(item.key)}
        >
          <span className="bottom-nav-icon">{item.icon}</span>
          <span className="bottom-nav-label">{t(item.key)}</span>
        </button>
      ))}
    </nav>
  );
};

export default Sidebar;
