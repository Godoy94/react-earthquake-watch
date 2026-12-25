import type { EarthquakePeriod } from "../types/earthquake";
import { formatDateTimePtBr } from "../utils/earthquakeUtils";

interface HeaderProps {
  period: EarthquakePeriod;
  onPeriodChange: (period: EarthquakePeriod) => void;
  generatedAt: number | null;
  loading: boolean;
  onReload: () => void;
}

export function Header({
  period,
  onPeriodChange,
  generatedAt,
  loading,
  onReload,
}: HeaderProps) {
  return (
    <header className="app-header">
      <div className="container header-inner">
        <div className="brand">
          <div className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 32 32" width="28" height="28" fill="none">
              <circle cx="16" cy="16" r="14" stroke="currentColor" strokeWidth="2" opacity="0.3" />
              <path
                d="M3 16h5l3-8 4 16 4-11 3 3h7"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <div>
            <h1>Sismo Radar</h1>
            <p className="brand-subtitle">
              Monitoramento sísmico global em tempo real · Dados públicos USGS
            </p>
          </div>
        </div>

        <div className="header-actions">
          <div className="period-toggle" role="group" aria-label="Período de monitoramento">
            <button
              type="button"
              className={period === "day" ? "toggle-btn active" : "toggle-btn"}
              aria-pressed={period === "day"}
              onClick={() => onPeriodChange("day")}
            >
              Últimas 24h
            </button>
            <button
              type="button"
              className={period === "week" ? "toggle-btn active" : "toggle-btn"}
              aria-pressed={period === "week"}
              onClick={() => onPeriodChange("week")}
            >
              Últimos 7 dias
            </button>
          </div>

          <button
            type="button"
            className="refresh-btn"
            onClick={onReload}
            disabled={loading}
            aria-label="Atualizar dados sísmicos"
          >
            {loading ? "Atualizando..." : "Atualizar"}
          </button>
        </div>
      </div>

      {generatedAt !== null && (
        <div className="container header-meta">
          <span className="status-dot" aria-hidden="true" />
          <span>Feed USGS atualizado em {formatDateTimePtBr(generatedAt)}</span>
        </div>
      )}
    </header>
  );
}
