import React, { useState } from "react";
import useAuthStore from "../store/authStore";
import useFieldStore from "../store/fieldStore";
import { useTranslation, languageOptions } from "../i18n/translations";

const LoginPage = () => {
  const { login } = useAuthStore();
  const { language, setLanguage } = useFieldStore();
  const { t } = useTranslation(language);
  const [step, setStep] = useState("form"); // form | otp
  const [method, setMethod] = useState("phone"); // phone | email
  const [value, setValue] = useState("");
  const [otp, setOtp] = useState("");
  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSendOTP = (e) => {
    e.preventDefault();
    if (!value.trim() || !name.trim()) { setError("Please fill all fields"); return; }
    if (method === "phone" && !/^\d{10}$/.test(value.replace(/\s/g,""))) { setError("Enter valid 10-digit phone number"); return; }
    if (method === "email" && !/\S+@\S+\.\S+/.test(value)) { setError("Enter valid email"); return; }
    setError(""); setLoading(true);
    setTimeout(() => { setLoading(false); setStep("otp"); }, 1000);
  };

  const handleVerifyOTP = (e) => {
    e.preventDefault();
    if (otp.length < 4) { setError("Enter the OTP"); return; }
    setError(""); setLoading(true);
    setTimeout(() => {
      setLoading(false);
      login({ name, phone: method === "phone" ? value : "", email: method === "email" ? value : "", location, id: Date.now().toString() });
    }, 800);
  };

  return (
    <div className="login-page">
      <div className="login-card">
        {/* Logo */}
        <div className="login-logo">
          <span className="login-logo-icon">🌾</span>
          <h1 className="login-logo-text">FarmMate</h1>
          <p className="login-tagline">Smart farming, simplified</p>
        </div>

        {/* Language */}
        <div className="login-lang-row">
          {languageOptions.map((l) => (
            <button key={l.code} className={`lang-pill ${language === l.code ? "active" : ""}`} onClick={() => setLanguage(l.code)}>
              {l.nativeLabel}
            </button>
          ))}
        </div>

        {step === "form" ? (
          <form onSubmit={handleSendOTP}>
            <div className="form-group">
              <label>Your Name *</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Ravi Kumar" />
            </div>
            <div className="form-group">
              <label>Location / Village</label>
              <input type="text" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="e.g. Coimbatore, Tamil Nadu" />
            </div>
            <div className="login-method-tabs">
              <button type="button" className={`method-tab ${method === "phone" ? "active" : ""}`} onClick={() => setMethod("phone")}>📱 Phone</button>
              <button type="button" className={`method-tab ${method === "email" ? "active" : ""}`} onClick={() => setMethod("email")}>✉️ Email</button>
            </div>
            <div className="form-group">
              <label>{method === "phone" ? "Phone Number *" : "Email Address *"}</label>
              <input
                type={method === "phone" ? "tel" : "email"}
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder={method === "phone" ? "10-digit mobile number" : "your@email.com"}
              />
            </div>
            {error && <p className="error-msg">{error}</p>}
            <button type="submit" className="btn-primary login-btn" disabled={loading}>
              {loading ? "Sending OTP..." : "Send OTP →"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOTP}>
            <p className="otp-hint">OTP sent to <strong>{value}</strong></p>
            <div className="form-group">
              <label>Enter OTP</label>
              <input
                type="number"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="Enter 4-digit OTP"
                maxLength={4}
                style={{ fontSize: 24, letterSpacing: 8, textAlign: "center" }}
                autoFocus
              />
              <p style={{ fontSize: 12, color: "var(--gray-500)", marginTop: 6 }}>
                Demo: any 4 digits work
              </p>
            </div>
            {error && <p className="error-msg">{error}</p>}
            <button type="submit" className="btn-primary login-btn" disabled={loading}>
              {loading ? "Verifying..." : "✅ Verify & Login"}
            </button>
            <button type="button" className="btn-secondary" style={{ width: "100%", marginTop: 10 }} onClick={() => { setStep("form"); setOtp(""); setError(""); }}>
              ← Change Number
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default LoginPage;
