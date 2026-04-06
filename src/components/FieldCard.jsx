import React from "react";
import { useTranslation } from "../i18n/translations";

const cropEmojis = {
  carrot: "🥕",
  beetroot: "🍠",
  cabbage: "🥬",
  garlic: "🧄",
  sugarcane: "🎋",
  potato: "🥔",
  rice: "🌾",
  wheat: "🌿",
  maize: "🌽",
  groundnut: "🥜",
  tomato: "🍅",
  onion: "🧅",
  chilli: "🌶️",
  banana: "🍌",
  other: "🌱",
};

const statusColors = {
  active: { bg: "#e8f5e9", text: "#2e7d32", dot: "#4caf50" },
  harvested: { bg: "#fff3e0", text: "#e65100", dot: "#ff9800" },
  fallow: { bg: "#f3e5f5", text: "#6a1b9a", dot: "#9c27b0" },
};

const FieldCard = ({ field, onEdit, onDelete, language }) => {
  const { t } = useTranslation(language);
  const colors = statusColors[field.status] || statusColors.active;
  const emoji = cropEmojis[field.cropType] || "🌱";

  const formatDate = (dateStr) => {
    if (!dateStr) return "—";
    return new Date(dateStr).toLocaleDateString();
  };

  return (
    <div className="field-card">
      <div className="field-card__header">
        <div className="field-card__crop-icon">{emoji}</div>
        <div className="field-card__info">
          <h3 className="field-card__name">{field.name}</h3>
          <p className="field-card__crop">
            {t(field.cropType.charAt(0).toUpperCase() + field.cropType.slice(1))}
          </p>
        </div>
        <div
          className="field-card__status"
          style={{ background: colors.bg, color: colors.text }}
        >
          <span
            className="field-card__status-dot"
            style={{ background: colors.dot }}
          />
          {t(field.status)}
        </div>
      </div>

      <div className="field-card__details">
        <div className="field-detail-item">
          <span className="field-detail-label">📐 {t("areaSizeAcres")}</span>
          <span className="field-detail-value">
            {field.areaSize} {t("acres")}
          </span>
        </div>
        <div className="field-detail-item">
          <span className="field-detail-label">🌤️ {t("season")}</span>
          <span className="field-detail-value">{t(field.season)}</span>
        </div>
        <div className="field-detail-item">
          <span className="field-detail-label">📅 {t("plantingDate")}</span>
          <span className="field-detail-value">
            {formatDate(field.plantingDate)}
          </span>
        </div>
      </div>

      {field.notes && (
        <p className="field-card__notes">📝 {field.notes}</p>
      )}

      <div className="field-card__actions">
        <button
          className="field-action-btn field-action-btn--edit"
          onClick={() => onEdit(field)}
        >
          ✏️ {t("editField")}
        </button>
        <button
          className="field-action-btn field-action-btn--delete"
          onClick={() => onDelete(field)}
        >
          🗑️ {t("deleteField")}
        </button>
      </div>
    </div>
  );
};

export default FieldCard;