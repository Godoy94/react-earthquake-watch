import type { EarthquakeKpis } from "../types/earthquake";
import { formatNumberPtBr } from "../utils/earthquakeUtils";

interface KpiCardsProps {
  kpis: EarthquakeKpis;
  totalInPeriod: number;
}

export function KpiCards({ kpis, totalInPeriod }: KpiCardsProps) {
  return (
    <section className="kpi-grid" aria-label="Indicadores sísmicos">
      <article className="kpi-card">
        <span className="kpi-label">Total de eventos</span>
        <strong className="kpi-value">{kpis.total.toLocaleString("pt-BR")}</strong>
        <span className="kpi-hint">
          de {totalInPeriod.toLocaleString("pt-BR")} registrados no período
        </span>
      </article>

      <article className="kpi-card">
        <span className="kpi-label">Magnitude máxima</span>
        <strong className="kpi-value kpi-value-accent">
          {kpis.maxMagnitude !== null ? `M ${formatNumberPtBr(kpis.maxMagnitude, 1)}` : "—"}
        </strong>
        <span className="kpi-hint" title={kpis.maxMagnitudePlace ?? undefined}>
          {kpis.maxMagnitudePlace ?? "Nenhum evento filtrado"}
        </span>
      </article>

      <article className={kpis.tsunamiAlerts > 0 ? "kpi-card kpi-card-alert" : "kpi-card"}>
        <span className="kpi-label">Alertas de tsunami</span>
        <strong className="kpi-value">{kpis.tsunamiAlerts}</strong>
        <span className="kpi-hint">
          {kpis.tsunamiAlerts > 0
            ? "Eventos com sinalização de tsunami"
            : "Sem alertas no filtro atual"}
        </span>
      </article>

      <article className="kpi-card">
        <span className="kpi-label">Profundidade média</span>
        <strong className="kpi-value">
          {kpis.averageDepthKm !== null
            ? `${formatNumberPtBr(kpis.averageDepthKm, 1)} km`
            : "—"}
        </strong>
        <span className="kpi-hint">Profundidade do hipocentro</span>
      </article>
    </section>
  );
}
