import { useMemo, useState } from "react";
import { EarthquakeList } from "./components/EarthquakeList";
import { EarthquakeModal } from "./components/EarthquakeModal";
import { FilterBar } from "./components/FilterBar";
import { Header } from "./components/Header";
import { KpiCards } from "./components/KpiCards";
import { MagnitudeChart } from "./components/MagnitudeChart";
import { StateBanner } from "./components/StateBanner";
import { useEarthquakes } from "./hooks/useEarthquakes";
import type { EarthquakeEvent, EarthquakePeriod, SortOption } from "./types/earthquake";
import {
  computeKpis,
  computeMagnitudeBuckets,
  filterEarthquakes,
  sortEarthquakes,
} from "./utils/earthquakeUtils";
import "./App.css";

const PAGE_SIZE = 25;

export function App() {
  const [period, setPeriod] = useState<EarthquakePeriod>("day");
  const [minMagnitude, setMinMagnitude] = useState<number>(0);
  const [regionQuery, setRegionQuery] = useState<string>("");
  const [sortBy, setSortBy] = useState<SortOption>("time-desc");
  const [visibleCount, setVisibleCount] = useState<number>(PAGE_SIZE);
  const [selectedEvent, setSelectedEvent] = useState<EarthquakeEvent | null>(null);

  const { events, generatedAt, loading, error, reload } = useEarthquakes(period);

  const filteredEvents = useMemo(
    () => filterEarthquakes(events, minMagnitude, regionQuery),
    [events, minMagnitude, regionQuery],
  );

  const sortedEvents = useMemo(
    () => sortEarthquakes(filteredEvents, sortBy),
    [filteredEvents, sortBy],
  );

  const kpis = useMemo(() => computeKpis(filteredEvents), [filteredEvents]);
  const buckets = useMemo(() => computeMagnitudeBuckets(filteredEvents), [filteredEvents]);

  const hasActiveFilters = minMagnitude > 0 || regionQuery.trim().length > 0;

  function handlePeriodChange(nextPeriod: EarthquakePeriod) {
    setPeriod(nextPeriod);
    setVisibleCount(PAGE_SIZE);
  }

  function handleMinMagnitudeChange(value: number) {
    setMinMagnitude(value);
    setVisibleCount(PAGE_SIZE);
  }

  function handleRegionQueryChange(value: string) {
    setRegionQuery(value);
    setVisibleCount(PAGE_SIZE);
  }

  function handleClearFilters() {
    setMinMagnitude(0);
    setRegionQuery("");
    setVisibleCount(PAGE_SIZE);
  }

  return (
    <div className="app-shell">
      <Header
        period={period}
        onPeriodChange={handlePeriodChange}
        generatedAt={generatedAt}
        loading={loading}
        onReload={reload}
      />

      <main className="container main-content">
        <FilterBar
          minMagnitude={minMagnitude}
          onMinMagnitudeChange={handleMinMagnitudeChange}
          regionQuery={regionQuery}
          onRegionQueryChange={handleRegionQueryChange}
          sortBy={sortBy}
          onSortByChange={setSortBy}
          hasActiveFilters={hasActiveFilters}
          onClearFilters={handleClearFilters}
        />

        {loading && (
          <StateBanner
            variant="loading"
            title="Carregando registros sísmicos..."
            description="Consultando o feed GeoJSON em tempo real do USGS Earthquake Hazards Program."
          />
        )}

        {!loading && error && (
          <StateBanner
            variant="error"
            title="Não foi possível carregar os dados sísmicos"
            description={error}
            actionLabel="Tentar novamente"
            onAction={reload}
          />
        )}

        {!loading && !error && (
          <>
            <KpiCards kpis={kpis} totalInPeriod={events.length} />

            {sortedEvents.length === 0 ? (
              <StateBanner
                variant="empty"
                title="Nenhum evento encontrado"
                description="Ajuste a magnitude mínima ou a busca por região para visualizar outros registros sísmicos."
                actionLabel={hasActiveFilters ? "Limpar filtros" : undefined}
                onAction={hasActiveFilters ? handleClearFilters : undefined}
              />
            ) : (
              <>
                <MagnitudeChart buckets={buckets} totalEvents={sortedEvents.length} />
                <EarthquakeList
                  events={sortedEvents}
                  visibleCount={visibleCount}
                  onLoadMore={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                  onSelectEvent={setSelectedEvent}
                />
              </>
            )}
          </>
        )}
      </main>

      <footer className="app-footer">
        <div className="container footer-inner">
          <span>Sismo Radar · Portfólio React 19 + TypeScript</span>
          <a
            href="https://earthquake.usgs.gov/earthquakes/feed/v1.0/geojson.php"
            target="_blank"
            rel="noopener noreferrer"
          >
            Fonte: USGS Earthquake Hazards API
          </a>
        </div>
      </footer>

      <EarthquakeModal event={selectedEvent} onClose={() => setSelectedEvent(null)} />
    </div>
  );
}

export default App;
