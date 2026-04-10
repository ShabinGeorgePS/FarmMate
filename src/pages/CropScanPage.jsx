import React, { useState, useRef } from "react";
import useInventoryStore from "../store/inventoryStore";
import useFieldStore from "../store/fieldStore";
import { useTranslation } from "../i18n/translations";

const SCAN_HISTORY_KEY = "farmmate-scan-history";
const getScanHistory = () => { try { return JSON.parse(localStorage.getItem(SCAN_HISTORY_KEY) || "[]"); } catch { return []; } };
const saveScanHistory = (h) => localStorage.setItem(SCAN_HISTORY_KEY, JSON.stringify(h.slice(0, 10)));

const CropScanPage = () => {
  const { items } = useInventoryStore();
  const { language } = useFieldStore();
  const { t } = useTranslation(language);
  const [imageData, setImageData] = useState(null);
  const [imageUrl, setImageUrl] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [history, setHistory] = useState(getScanHistory());
  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);

  const handleFile = (file) => {
    if (!file || !file.type.startsWith("image/")) return;
    setResult(null); setError(null);
    setImageUrl(URL.createObjectURL(file));
    const reader = new FileReader();
    reader.onload = (e) => setImageData({ base64: e.target.result.split(",")[1], mediaType: file.type });
    reader.readAsDataURL(file);
  };

  const inventoryList = items.map((i) => i.name + " (" + i.type + ", " + i.quantity + " " + i.unit + ")").join(", ") || "None";
  const langName = { en:"English", ta:"Tamil", hi:"Hindi", te:"Telugu", kn:"Kannada", ml:"Malayalam" }[language] || "English";

  const analyzeImage = async () => {
    if (!imageData) return;
    setAnalyzing(true); setError(null);
    const prompt = "You are an expert agricultural scientist. Analyze this crop/plant image and respond ONLY in " + langName + " language.\n\nAvailable inventory: " + inventoryList + "\n\nRespond ONLY as valid JSON (no markdown):\n{\"issue\":\"disease name or Healthy\",\"severity\":\"healthy|mild|moderate|severe\",\"description\":\"2-3 sentence explanation\",\"treatments\":[{\"name\":\"product\",\"source\":\"available|suggested\",\"note\":\"how to use\"}],\"prevention\":\"one tip\"}";
    try {
      const res = await fetch("http://localhost:3001/api/ai/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [{ role: "user", content: [
            { type: "image", source: { type: "base64", media_type: imageData.mediaType, data: imageData.base64 } },
            { type: "text", text: prompt },
          ]}],
        }),
      });
      const data = await res.json();
      const text = data.content?.find((c) => c.type === "text")?.text || "";
      const match = text.match(/\{[\s\S]*\}/);
      if (!match) throw new Error("Parse error");
      const parsed = JSON.parse(match[0]);
      setResult(parsed);
      const entry = { id: Date.now(), imageUrl, issue: parsed.issue, severity: parsed.severity, date: new Date().toLocaleDateString() };
      const updated = [entry, ...history];
      setHistory(updated); saveScanHistory(updated);
    } catch {
      setError("Analysis failed. Please check your connection and try again.");
    } finally {
      setAnalyzing(false);
    }
  };

  const reset = () => { setImageData(null); setImageUrl(null); setResult(null); setError(null); };

  const sevClass = { healthy:"severity--healthy", mild:"severity--mild", moderate:"severity--moderate", severe:"severity--severe" };

  return (
    <div className="page-container crop-scan-page">
      <div className="page-header">
        <div><h1 className="page-title">{t("cropScan")}</h1><p className="page-subtitle">AI-powered crop disease detection</p></div>
      </div>

      {!imageUrl && (
        <div className="scan-upload-area" onClick={() => fileInputRef.current?.click()}>
          <div className="scan-upload-icon">🌿</div>
          <p className="scan-upload-title">Take or upload a crop photo</p>
          <p className="scan-upload-sub">Point at a leaf, stem, or affected area for best results</p>
          <div className="scan-upload-actions" onClick={(e) => e.stopPropagation()}>
            <button className="scan-btn-camera" onClick={() => cameraInputRef.current?.click()}>📷 Open Camera</button>
            <button className="scan-btn-gallery" onClick={() => fileInputRef.current?.click()}>🖼️ Choose Photo</button>
          </div>
          <input ref={fileInputRef} type="file" accept="image/*" style={{display:"none"}} onChange={(e) => handleFile(e.target.files[0])} />
          <input ref={cameraInputRef} type="file" accept="image/*" capture="environment" style={{display:"none"}} onChange={(e) => handleFile(e.target.files[0])} />
        </div>
      )}

      {imageUrl && !analyzing && (
        <div className="scan-preview">
          <img src={imageUrl} alt="Crop" />
          <div className="scan-preview-actions">
            <button className="btn-secondary" onClick={reset}>🔄 Change Photo</button>
            {!result && <button className="btn-primary" onClick={analyzeImage}>🔍 Analyse Crop</button>}
          </div>
        </div>
      )}

      {analyzing && (
        <div className="analyzing-overlay">
          <div className="analyzing-spinner" />
          <p className="analyzing-text">Analysing your crop...</p>
          <p className="analyzing-sub">AI is checking for diseases, pests, and deficiencies</p>
        </div>
      )}

      {error && <div className="low-stock-banner" style={{background:"var(--red-light)",borderColor:"var(--red)",color:"var(--red)"}}>⚠️ {error}</div>}

      {result && (
        <div className="scan-result">
          <div className="scan-result__header">
            <p className="scan-result__issue">{result.issue}</p>
            <span className={"scan-result__severity " + (sevClass[result.severity] || "severity--mild")}>
              {result.severity?.charAt(0).toUpperCase() + result.severity?.slice(1)}
            </span>
          </div>
          <div className="scan-result__section">
            <p className="scan-result__section-title">📋 Description</p>
            <p className="scan-result__desc">{result.description}</p>
          </div>
          {result.treatments?.length > 0 && (
            <div className="scan-result__section">
              <p className="scan-result__section-title">💊 Recommended Treatments</p>
              {result.treatments.map((tr, i) => (
                <div key={i} className={"treatment-item treatment-item--" + tr.source}>
                  <span>{tr.source === "available" ? "✅" : "🛒"}</span>
                  <div>
                    <strong>{tr.name}</strong>
                    {tr.source === "available" && <span style={{fontSize:11,marginLeft:6,background:"#c8e6c9",padding:"2px 6px",borderRadius:4}}>In Stock</span>}
                    {tr.source === "suggested" && <span style={{fontSize:11,marginLeft:6,background:"#bbdefb",padding:"2px 6px",borderRadius:4}}>Buy New</span>}
                    {tr.note && <p style={{fontSize:12,marginTop:3,opacity:0.8}}>{tr.note}</p>}
                  </div>
                </div>
              ))}
            </div>
          )}
          {result.prevention && (
            <div className="scan-result__section">
              <p className="scan-result__section-title">🛡️ Prevention</p>
              <p className="scan-result__desc">{result.prevention}</p>
            </div>
          )}
          <button className="btn-secondary" style={{width:"100%",marginTop:8}} onClick={reset}>📷 Scan Another Crop</button>
        </div>
      )}

      {history.length > 0 && !result && (
        <div className="scan-history">
          <h2 className="section-title">Previous Scans</h2>
          {history.map((entry) => (
            <div key={entry.id} className="scan-history-item">
              <div className="scan-history-thumb" style={{display:"flex",alignItems:"center",justifyContent:"center",fontSize:22,background:"var(--gray-100)"}}>🌿</div>
              <div className="scan-history-info">
                <p className="scan-history-issue">{entry.issue}</p>
                <p className="scan-history-date">{entry.date}</p>
              </div>
              <span className={"scan-result__severity " + (sevClass[entry.severity] || "severity--mild")} style={{fontSize:11,padding:"3px 10px"}}>
                {entry.severity}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CropScanPage;
