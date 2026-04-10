import React from "react";
import useFieldStore from "../store/fieldStore";
import useAuthStore from "../store/authStore";
import { useTranslation, languageOptions } from "../i18n/translations";

const NAV_ITEMS = [
  { key: "dashboard", icon: "🏠" },
  { key: "fields",    icon: "🗺️" },
  { key: "workers",   icon: "👷" },
  { key: "inventory", icon: "🧪" },
  { key: "tasks",     icon: "📋" },
  { key: "cropScan",  icon: "📸" },
  { key: "reports",   icon: "📊" },
  { key: "weather",   icon: "🌤️" },
  { key: "settings",  icon: "⚙️" },
];

const Sidebar = ({ activePage, onNavigate }) => {
  const { language, setLanguage, farmerName } = useFieldStore();
  const { logout, user } = useAuthStore();
  const { t } = useTranslation(language);

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <span className="sidebar-logo-icon">🌾</span>
        <span className="sidebar-logo-text">{t("appName")}</span>
      </div>
      <div className="sidebar-profile">
        <div className="sidebar-avatar">{(user?.name || farmerName || "F").charAt(0).toUpperCase()}</div>
        <div className="sidebar-profile-info">
          <p className="sidebar-profile-name">{user?.name || farmerName}</p>
          <p className="sidebar-profile-role">{user?.location || "Farmer"}</p>
        </div>
      </div>
      <nav className="sidebar-nav">
        {NAV_ITEMS.map((item) => (
          <button key={item.key} className={`sidebar-nav-item ${activePage === item.key ? "active" : ""}`} onClick={() => onNavigate(item.key)}>
            <span className="sidebar-nav-icon">{item.icon}</span>
            <span className="sidebar-nav-label">{t(item.key) || item.key}</span>
          </button>
        ))}
      </nav>
      <div className="sidebar-lang">
        <label className="sidebar-lang-label">🌐 {t("language")}</label>
        <select value={language} onChange={(e) => setLanguage(e.target.value)} className="sidebar-lang-select">
          {languageOptions.map((opt) => <option key={opt.code} value={opt.code}>{opt.nativeLabel}</option>)}
        </select>
      </div>
      <button className="sidebar-logout" onClick={logout}>🚪 {t("logout")}</button>
    </aside>
  );
};

export const BottomNav = ({ activePage, onNavigate }) => {
  const { language } = useFieldStore();
  const { t } = useTranslation(language);
  return (
    <nav className="bottom-nav">
      {NAV_ITEMS.slice(0, 5).map((item) => (
        <button key={item.key} className={`bottom-nav-item ${activePage === item.key ? "active" : ""}`} onClick={() => onNavigate(item.key)}>
          <span className="bottom-nav-icon">{item.icon}</span>
          <span className="bottom-nav-label">{t(item.key) || item.key}</span>
        </button>
      ))}
    </nav>
  );
};

export default Sidebar;
