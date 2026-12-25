import { useEffect } from "react";
import type { EarthquakeEvent } from "../types/earthquake";
import {
  formatCoordinate,
  formatDateTimePtBr,
  formatNumberPtBr,
  SEVERITY_LABELS,
} from "../utils/earthquakeUtils";

interface EarthquakeModalProps {
  event: EarthquakeEvent | null;
  onClose: () => void;
}

const ALERT_LABELS: Record<string, string> = {
  green: "Verde (baixo impacto)",
  yellow: "Amarelo (atenção)",
  orange: "Laranja (alto impacto)",
  red: "Vermelho (crítico)",
};

export function EarthquakeModal({ event, onClose }: EarthquakeModalProps) {
  useEffect(() => {
    if (!event) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        onClose();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [event, onClose]);

  if (!event) return null;

  const osmUrl = `https://www.openstreetmap.org/?mlat=${event.latitude}&mlon=${event.longitude}#map=6/${event.latitude}/${event.longitude}`;

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        className="modal-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-event-title"
      >
        <div className="modal-header">
          <div className="modal-title-group">
            <span className={`modal-mag-pill severity-${event.severity}`}>
              M {formatNumberPtBr(event.magnitude, 1)} ({event.magType.toUpperCase()})
            </span>
            <h2 id="modal-event-title">{event.place}</h2>
            <p className="modal-subtitle">{SEVERITY_LABELS[event.severity]}</p>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Fechar detalhes do evento"
          >
            ✕
          </button>
        </div>

        <dl className="detail-grid">
          <div className="detail-item">
            <dt>Data e hora</dt>
            <dd>{formatDateTimePtBr(event.time)}</dd>
          </div>
          <div className="detail-item">
            <dt>Profundidade</dt>
            <dd>{formatNumberPtBr(event.depthKm, 1)} km</dd>
          </div>
          <div className="detail-item">
            <dt>Latitude</dt>
            <dd>{formatCoordinate(event.latitude, "lat")}</dd>
          </div>
          <div className="detail-item">
            <dt>Longitude</dt>
            <dd>{formatCoordinate(event.longitude, "lon")}</dd>
          </div>
          <div className="detail-item">
            <dt>Alerta de tsunami</dt>
            <dd>{event.tsunami ? "Sim — verificar boletim oficial" : "Não"}</dd>
          </div>
          <div className="detail-item">
            <dt>Nível PAGER</dt>
            <dd>{event.alert ? ALERT_LABELS[event.alert] ?? event.alert : "Não classificado"}</dd>
          </div>
          <div className="detail-item">
            <dt>Significância</dt>
            <dd>{event.significance} pts</dd>
          </div>
          <div className="detail-item">
            <dt>Status da revisão</dt>
            <dd>{event.status === "reviewed" ? "Revisado por sismólogo" : "Automático"}</dd>
          </div>
          {event.felt !== null && (
            <div className="detail-item">
              <dt>Relatos sentidos</dt>
              <dd>{event.felt.toLocaleString("pt-BR")} relatos</dd>
            </div>
          )}
        </dl>

        <div className="modal-actions">
          <a
            href={event.url}
            target="_blank"
            rel="noopener noreferrer"
            className="primary-link-btn"
          >
            Abrir relatório na USGS ↗
          </a>
          <a
            href={osmUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="secondary-link-btn"
          >
            Ver epicentro no mapa ↗
          </a>
        </div>
      </div>
    </div>
  );
}
