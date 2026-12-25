import type { EarthquakeEvent } from "../types/earthquake";
import {
  formatDateTimePtBr,
  formatNumberPtBr,
  formatRelativeTimePtBr,
  SEVERITY_SHORT_LABELS,
} from "../utils/earthquakeUtils";

interface EarthquakeListProps {
  events: EarthquakeEvent[];
  visibleCount: number;
  onLoadMore: () => void;
  onSelectEvent: (event: EarthquakeEvent) => void;
}

export function EarthquakeList({
  events,
  visibleCount,
  onLoadMore,
  onSelectEvent,
}: EarthquakeListProps) {
  const visibleEvents = events.slice(0, visibleCount);
  const remaining = events.length - visibleEvents.length;

  return (
    <section className="events-card" aria-label="Lista de eventos sísmicos">
      <div className="card-header">
        <div>
          <h2>Eventos sísmicos registrados</h2>
          <p className="card-subtitle">
            Exibindo {visibleEvents.length.toLocaleString("pt-BR")} de{" "}
            {events.length.toLocaleString("pt-BR")} eventos filtrados
          </p>
        </div>
      </div>

      <ul className="events-list">
        {visibleEvents.map((event) => (
          <li key={event.id} className="event-item">
            <button
              type="button"
              className="event-row-btn"
              onClick={() => onSelectEvent(event)}
              aria-label={`Ver detalhes do tremor de magnitude ${event.magnitude} em ${event.place}`}
            >
              <div className={`mag-badge severity-${event.severity}`}>
                <span className="mag-number">{formatNumberPtBr(event.magnitude, 1)}</span>
                <span className="mag-label">{SEVERITY_SHORT_LABELS[event.severity]}</span>
              </div>

              <div className="event-main">
                <div className="event-place-line">
                  <strong className="event-place">{event.place}</strong>
                  {event.tsunami && <span className="tsunami-pill">Alerta de tsunami</span>}
                </div>
                <div className="event-meta">
                  <span>{formatDateTimePtBr(event.time)}</span>
                  <span aria-hidden="true">·</span>
                  <span>{formatRelativeTimePtBr(event.time)}</span>
                  <span aria-hidden="true">·</span>
                  <span>Profundidade: {formatNumberPtBr(event.depthKm, 1)} km</span>
                </div>
              </div>

              <span className="event-chevron" aria-hidden="true">
                Detalhes →
              </span>
            </button>
          </li>
        ))}
      </ul>

      {remaining > 0 && (
        <div className="load-more-wrap">
          <button type="button" className="load-more-btn" onClick={onLoadMore}>
            Carregar mais eventos ({remaining.toLocaleString("pt-BR")} restantes)
          </button>
        </div>
      )}
    </section>
  );
}
