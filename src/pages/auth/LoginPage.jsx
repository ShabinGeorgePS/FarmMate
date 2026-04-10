import React, { useState } from "react";
import useAuthStore from "../../store/authStore";
import useFieldStore from "../../store/fieldStore";
import { useTranslation, languageOptions } from "../../i18n/translations";

const LoginPage = () => {
  const { login } = useAuthStore();
  const { language, setLanguage } = useFieldStore();
  const { t } = useTranslation(language);
  const [step, setStep] = useState("landing"); // landing | phone | otp | profile
  const [form, setForm] = useState({ phone: "", otp: "", name: "", location: "", farmSize: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Simulate OTP send
  const handleSendOtp = () => {
    if (!form.phone || form.phone.length < 10) { setError("Enter a valid 10-digit phone number"); return; }
    setError(""); setLoading(true);
    setTimeout(() => { setLoading(false); setStep("otp"); }, 1000);
  };

  // Simulate OTP verify (accept any 4-digit code for demo)
  const handleVerifyOtp = () => {
    if (form.otp.length < 4) { setError("Enter the 4-digit OTP"); return; }
    setError(""); setStep("profile");
  };

  const handleCompleteProfile = () => {
    if (!form.name.trim()) { setError("Please enter your name"); return; }
    login({ name: form.name, phone: form.phone, location: form.location, farmSize: form.farmSize, avatar: form.name.charAt(0).toUpperCase() });
  };

  const inp = "w-full px-4 py-3 rounded-xl border border-gray-200 font-sans text-base outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100 transition";

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(160deg, #1b5e20 0%, #2e7d32 50%, #4caf50 100%)", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      {/* Language selector */}
      <div style={{ position: "absolute", top: 20, right: 20 }}>
        <select value={language} onChange={(e) => setLanguage(e.target.value)}
          style={{ padding: "8px 12px", borderRadius: 8, border: "1px solid rgba(255,255,255,0.3)", background: "rgba(255,255,255,0.15)", color: "white", fontSize: 13, cursor: "pointer", outline: "none" }}>
          {languageOptions.map((l) => <option key={l.code} value={l.code} style={{ color: "#000" }}>{l.nativeLabel}</option>)}
        </select>
      </div>

      <div style={{ background: "white", borderRadius: 24, padding: "40px 36px", width: "100%", maxWidth: 420, boxShadow: "0 24px 64px rgba(0,0,0,0.2)" }}>

        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <div style={{ fontSize: 52, marginBottom: 8 }}>🌾</div>
          <h1 style={{ fontFamily: "'Baloo 2', cursive", fontSize: 28, fontWeight: 800, color: "#1b5e20", margin: 0 }}>{t("appName")}</h1>
          <p style={{ color: "#9e9e9e", fontSize: 14, marginTop: 4 }}>Smart Farm Management</p>
        </div>

        {/* LANDING */}
        {step === "landing" && (
          <>
            <div style={{ background: "#e8f5e9", borderRadius: 16, padding: "20px", marginBottom: 24, textAlign: "center" }}>
              <p style={{ fontSize: 14, color: "#2e7d32", lineHeight: 1.6, margin: 0 }}>
                🗺️ Manage fields &nbsp;·&nbsp; 👷 Track workers<br/>
                🧪 Monitor inventory &nbsp;·&nbsp; 📸 AI crop scan
              </p>
            </div>
            <button onClick={() => setStep("phone")} style={{ width: "100%", padding: "14px", background: "#2e7d32", color: "white", border: "none", borderRadius: 12, fontSize: 16, fontWeight: 700, cursor: "pointer", fontFamily: "'Baloo 2', cursive" }}>
              📱 Login with Phone
            </button>
          </>
        )}

        {/* PHONE */}
        {step === "phone" && (
          <>
            <h2 style={{ fontFamily: "'Baloo 2', cursive", fontSize: 20, fontWeight: 700, marginBottom: 6 }}>Enter your phone</h2>
            <p style={{ color: "#9e9e9e", fontSize: 13, marginBottom: 20 }}>We'll send a 4-digit OTP to verify</p>
            <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
              <span style={{ padding: "12px 14px", border: "1px solid #e0e0e0", borderRadius: 12, fontSize: 14, color: "#555", background: "#f5f5f5" }}>🇮🇳 +91</span>
              <input className={inp} type="tel" maxLength={10} value={form.phone}
                onChange={(e) => { setForm({ ...form, phone: e.target.value }); setError(""); }}
                placeholder="9876543210" style={{ flex: 1 }} />
            </div>
            {error && <p style={{ color: "#c62828", fontSize: 13, marginBottom: 12 }}>{error}</p>}
            <button onClick={handleSendOtp} disabled={loading}
              style={{ width: "100%", padding: 14, background: loading ? "#a5d6a7" : "#2e7d32", color: "white", border: "none", borderRadius: 12, fontSize: 15, fontWeight: 700, cursor: loading ? "not-allowed" : "pointer" }}>
              {loading ? "Sending..." : "Send OTP →"}
            </button>
            <button onClick={() => setStep("landing")} style={{ width: "100%", padding: 12, background: "none", border: "none", color: "#9e9e9e", fontSize: 13, cursor: "pointer", marginTop: 8 }}>← Back</button>
          </>
        )}

        {/* OTP */}
        {step === "otp" && (
          <>
            <h2 style={{ fontFamily: "'Baloo 2', cursive", fontSize: 20, fontWeight: 700, marginBottom: 6 }}>Enter OTP</h2>
            <p style={{ color: "#9e9e9e", fontSize: 13, marginBottom: 20 }}>Sent to +91 {form.phone} &nbsp;<span style={{ color: "#2e7d32", cursor: "pointer" }} onClick={() => setStep("phone")}>Change</span></p>
            <div style={{ background: "#e8f5e9", borderRadius: 10, padding: "10px 14px", fontSize: 13, color: "#2e7d32", marginBottom: 16 }}>
              🔔 Demo mode: enter any 4 digits (e.g. <strong>1234</strong>)
            </div>
            <input type="number" maxLength={4} value={form.otp}
              onChange={(e) => { setForm({ ...form, otp: e.target.value }); setError(""); }}
              placeholder="_ _ _ _"
              style={{ width: "100%", padding: "14px", border: "2px solid #e0e0e0", borderRadius: 12, fontSize: 28, fontWeight: 700, textAlign: "center", letterSpacing: 16, outline: "none", boxSizing: "border-box" }} />
            {error && <p style={{ color: "#c62828", fontSize: 13, margin: "8px 0" }}>{error}</p>}
            <button onClick={handleVerifyOtp} style={{ width: "100%", padding: 14, background: "#2e7d32", color: "white", border: "none", borderRadius: 12, fontSize: 15, fontWeight: 700, cursor: "pointer", marginTop: 14 }}>
              Verify OTP ✓
            </button>
          </>
        )}

        {/* PROFILE */}
        {step === "profile" && (
          <>
            <h2 style={{ fontFamily: "'Baloo 2', cursive", fontSize: 20, fontWeight: 700, marginBottom: 6 }}>Set up your profile</h2>
            <p style={{ color: "#9e9e9e", fontSize: 13, marginBottom: 20 }}>Tell us a bit about your farm</p>
            {[
              { key: "name", label: "Your Name *", placeholder: "e.g. Ravi Kumar" },
              { key: "location", label: "Village / District", placeholder: "e.g. Coimbatore, Tamil Nadu" },
              { key: "farmSize", label: "Total Farm Size (Acres)", placeholder: "e.g. 10" },
            ].map(({ key, label, placeholder }) => (
              <div key={key} style={{ marginBottom: 14 }}>
                <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "#616161", marginBottom: 5 }}>{label}</label>
                <input type="text" value={form[key]} onChange={(e) => { setForm({ ...form, [key]: e.target.value }); setError(""); }}
                  placeholder={placeholder} style={{ width: "100%", padding: "11px 14px", border: "1px solid #e0e0e0", borderRadius: 10, fontSize: 14, outline: "none", boxSizing: "border-box" }} />
              </div>
            ))}
            {error && <p style={{ color: "#c62828", fontSize: 13, marginBottom: 8 }}>{error}</p>}
            <button onClick={handleCompleteProfile} style={{ width: "100%", padding: 14, background: "#2e7d32", color: "white", border: "none", borderRadius: 12, fontSize: 15, fontWeight: 700, cursor: "pointer", marginTop: 6 }}>
              🌾 Enter FarmMate
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default LoginPage;
