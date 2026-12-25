import type { MagnitudeBucket, SeverityLevel } from "../types/earthquake";

interface MagnitudeChartProps {
  buckets: MagnitudeBucket[];
  totalEvents: number;
}

const SEVERITY_COLORS: Record<SeverityLevel, string> = {
  micro: "#0d9488",
  minor: "#0284c7",
  moderate: "#d97706",
  strong: "#ea580c",
  major: "#dc2626",
};

export function MagnitudeChart({ buckets, totalEvents }: MagnitudeChartProps) {
  const maxCount = Math.max(1, ...buckets.map((b) => b.count));
  const chartWidth = 520;
  const chartHeight = 200;
  const paddingTop = 26;
  const paddingBottom = 34;
  const usableHeight = chartHeight - paddingTop - paddingBottom;
  const barSlotWidth = chartWidth / buckets.length;
  const barWidth = Math.min(62, barSlotWidth - 26);

  const summaryText = buckets
    .map((b) => `${b.label}: ${b.count} eventos`)
    .join("; ");

  return (
    <section className="chart-card" aria-label="Distribuição de magnitude">
      <div className="card-header">
        <div>
          <h2>Distribuição por magnitude</h2>
          <p className="card-subtitle">
            Quantidade de sismos por faixa de intensidade ({totalEvents.toLocaleString("pt-BR")} no filtro)
          </p>
        </div>
      </div>

      <div className="chart-wrapper">
        <svg
          viewBox={`0 0 ${chartWidth} ${chartHeight}`}
          role="img"
          aria-label={`Gráfico de distribuição de magnitude. ${summaryText}`}
          className="magnitude-svg"
        >
          <title>Distribuição de terremotos por faixa de magnitude</title>
          <desc>{summaryText}</desc>

          <line
            x1={12}
            y1={chartHeight - paddingBottom}
            x2={chartWidth - 12}
            y2={chartHeight - paddingBottom}
            stroke="#cbd5e1"
            strokeWidth={1.5}
          />

          {buckets.map((bucket, index) => {
            const heightRatio = bucket.count / maxCount;
            const barHeight = bucket.count > 0 ? Math.max(8, heightRatio * usableHeight) : 2;
            const x = index * barSlotWidth + (barSlotWidth - barWidth) / 2;
            const y = chartHeight - paddingBottom - barHeight;
            const centerX = x + barWidth / 2;
            const percent =
              totalEvents > 0 ? Math.round((bucket.count / totalEvents) * 100) : 0;

            return (
              <g key={bucket.id}>
                <rect
                  x={x}
                  y={y}
                  width={barWidth}
                  height={barHeight}
                  rx={6}
                  fill={SEVERITY_COLORS[bucket.severity]}
                  opacity={bucket.count > 0 ? 0.92 : 0.25}
                >
                  <title>{`Faixa ${bucket.label}: ${bucket.count} eventos (${percent}%)`}</title>
                </rect>

                <text
                  x={centerX}
                  y={y - 7}
                  textAnchor="middle"
                  fontSize="12"
                  fontWeight="700"
                  fill="#0f172a"
                >
                  {bucket.count}
                </text>

                <text
                  x={centerX}
                  y={chartHeight - 12}
                  textAnchor="middle"
                  fontSize="12"
                  fontWeight="600"
                  fill="#475569"
                >
                  {bucket.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </section>
  );
}
