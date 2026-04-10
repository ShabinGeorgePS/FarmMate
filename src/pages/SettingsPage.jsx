import React, { useState } from "react";
import useAuthStore from "../store/authStore";
import useFieldStore from "../store/fieldStore";
import { useTranslation, languageOptions } from "../i18n/translations";

const SettingsPage = () => {
  const { user, updateProfile, logout } = useAuthStore();
  const { language, setLanguage, setFarmerName } = useFieldStore();
  const { t } = useTranslation(language);
  const [form, setForm] = useState({ name: user?.name || "", location: user?.location || "", farmSize: user?.farmSize || "" });
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    updateProfile(form);
    setFarmerName(form.name);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const Section = ({ title, children }) => (
    <div style={{ background:"white", borderRadius:16, padding:20, marginBottom:16, boxShadow:"var(--shadow)" }}>
      <h3 style={{ fontFamily:"'Baloo 2',cursive", fontSize:16, fontWeight:700, color:"var(--gray-700)", marginBottom:16, paddingBottom:10, borderBottom:"1px solid var(--gray-100)" }}>{title}</h3>
      {children}
    </div>
  );

  const Field = ({ label, value, onChange, type = "text", placeholder }) => (
    <div style={{ marginBottom:14 }}>
      <label style={{ display:"block", fontSize:12, fontWeight:600, color:"var(--gray-600)", marginBottom:5 }}>{label}</label>
      <input type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder}
        style={{ width:"100%", padding:"10px 14px", border:"1px solid var(--gray-300)", borderRadius:10, fontSize:14, outline:"none", boxSizing:"border-box" }} />
    </div>
  );

  return (
    <div className="page-container" style={{ maxWidth:600 }}>
      <div className="page-header">
        <div><h1 className="page-title">{t("settings")}</h1><p className="page-subtitle">Manage your account</p></div>
      </div>

      {/* Profile */}
      <Section title="👤 Farmer Profile">
        <Field label="Your Name" value={form.name} onChange={(v) => setForm({...form, name:v})} placeholder="Ravi Kumar" />
        <Field label="Village / District" value={form.location} onChange={(v) => setForm({...form, location:v})} placeholder="Coimbatore, Tamil Nadu" />
        <Field label="Farm Size (Acres)" value={form.farmSize} onChange={(v) => setForm({...form, farmSize:v})} placeholder="e.g. 10" type="number" />
        <button onClick={handleSave} style={{ padding:"10px 24px", background: saved ? "#4caf50" : "var(--green-primary)", color:"white", border:"none", borderRadius:10, fontSize:14, fontWeight:600, cursor:"pointer", transition:"background 0.2s" }}>
          {saved ? "✅ Saved!" : "Save Changes"}
        </button>
      </Section>

      {/* Language */}
      <Section title="🌐 Language">
        <div style={{ display:"flex", flexWrap:"wrap", gap:8 }}>
          {languageOptions.map((opt) => (
            <button key={opt.code} onClick={() => setLanguage(opt.code)}
              style={{ padding:"8px 18px", border:`2px solid ${language === opt.code ? "var(--green-primary)" : "var(--gray-200)"}`, borderRadius:100, background: language === opt.code ? "var(--green-pale)" : "white", color: language === opt.code ? "var(--green-dark)" : "var(--gray-600)", fontWeight: language === opt.code ? 700 : 500, cursor:"pointer", fontSize:13 }}>
              {opt.nativeLabel}
            </button>
          ))}
        </div>
      </Section>

      {/* About */}
      <Section title="ℹ️ About FarmMate">
        {[["Version","1.0.0 (Phase 4)"],["Built with","React + Vite + Zustand"],["AI Engine","Claude (Anthropic)"],["Languages","Tamil, Hindi, Telugu, Kannada, Malayalam, English"]].map(([k,v]) => (
          <div key={k} style={{ display:"flex", justifyContent:"space-between", padding:"8px 0", borderBottom:"1px solid var(--gray-100)", fontSize:13 }}>
            <span style={{ color:"var(--gray-600)" }}>{k}</span>
            <span style={{ fontWeight:600 }}>{v}</span>
          </div>
        ))}
      </Section>

      {/* Logout */}
      <Section title="🔐 Account">
        <p style={{ fontSize:13, color:"var(--gray-500)", marginBottom:14 }}>
          Logged in as <strong>{user?.name}</strong> · {user?.phone ? `+91 ${user.phone}` : ""}
        </p>
        <button onClick={logout}
          style={{ padding:"10px 24px", background:"white", color:"var(--red)", border:"2px solid var(--red)", borderRadius:10, fontSize:14, fontWeight:600, cursor:"pointer" }}>
          🚪 Logout
        </button>
      </Section>
    </div>
  );
};

export default SettingsPage;
