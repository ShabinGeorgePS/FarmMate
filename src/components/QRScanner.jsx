import React, { useEffect, useRef, useState } from "react";

const QRScanner = ({ onScan, onClose }) => {
  const scannerRef = useRef(null);
  const instanceRef = useRef(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let html5QrCode;

    const loadAndStart = async () => {
      if (!window.Html5Qrcode) {
        await new Promise((resolve, reject) => {
          const script = document.createElement("script");
          script.src = "https://cdnjs.cloudflare.com/ajax/libs/html5-qrcode/2.3.8/html5-qrcode.min.js";
          script.onload = resolve;
          script.onerror = () => reject(new Error("Failed to load QR library"));
          document.head.appendChild(script);
        });
      }

      try {
        html5QrCode = new window.Html5Qrcode("qr-reader");
        instanceRef.current = html5QrCode;

        await html5QrCode.start(
          { facingMode: "environment" },
          { fps: 10, qrbox: { width: 220, height: 220 } },
          (decodedText) => {
            let parsed = {};
            try { parsed = JSON.parse(decodedText); }
            catch { parsed = { name: decodedText }; }
            onScan(parsed);
            html5QrCode.stop().catch(() => {});
          },
          () => {}
        );
        setLoading(false);
      } catch (err) {
        setError("Camera access denied or not available.");
        setLoading(false);
      }
    };

    loadAndStart();

    return () => {
      if (instanceRef.current) {
        instanceRef.current.stop().catch(() => {});
      }
    };
  }, []);

  return (
    <div className="qr-overlay" onClick={onClose}>
      <div className="qr-container" onClick={(e) => e.stopPropagation()}>
        <div className="qr-header">
          <h3>📷 Scan Product QR Code</h3>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        {loading && (
          <div className="qr-loading">
            <div className="qr-spinner" />
            <p>Starting camera...</p>
          </div>
        )}

        {error ? (
          <div className="qr-error">
            <p>⚠️ {error}</p>
            <p style={{ fontSize: 13, marginTop: 8, color: "var(--gray-500)" }}>
              Please allow camera access and try again.
            </p>
            <button className="btn-secondary" style={{ marginTop: 16 }} onClick={onClose}>Close</button>
          </div>
        ) : (
          <>
            <div id="qr-reader" ref={scannerRef} style={{ width: "100%" }} />
            <p className="qr-hint">Point camera at the product QR code</p>
          </>
        )}
      </div>
    </div>
  );
};

export default QRScanner;
