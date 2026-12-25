import type { SortOption } from "../types/earthquake";
import { formatNumberPtBr } from "../utils/earthquakeUtils";

interface FilterBarProps {
  minMagnitude: number;
  onMinMagnitudeChange: (value: number) => void;
  regionQuery: string;
  onRegionQueryChange: (value: string) => void;
  sortBy: SortOption;
  onSortByChange: (value: SortOption) => void;
  hasActiveFilters: boolean;
  onClearFilters: () => void;
}

const MAGNITUDE_CHIPS = [
  { label: "Todos", value: 0 },
  { label: "≥ 2.5", value: 2.5 },
  { label: "≥ 4.5", value: 4.5 },
  { label: "≥ 6.0", value: 6.0 },
];

export function FilterBar({
  minMagnitude,
  onMinMagnitudeChange,
  regionQuery,
  onRegionQueryChange,
  sortBy,
  onSortByChange,
  hasActiveFilters,
  onClearFilters,
}: FilterBarProps) {
  return (
    <section className="filter-panel" aria-label="Filtros e ordenação">
      <div className="filter-row">
        <div className="search-field">
          <label htmlFor="region-search">Buscar por região ou local</label>
          <input
            id="region-search"
            type="search"
            placeholder="Ex.: Japan, Chile, Alaska, California..."
            value={regionQuery}
            onChange={(e) => onRegionQueryChange(e.target.value)}
          />
        </div>

        <div className="sort-field">
          <label htmlFor="sort-select">Ordenar eventos</label>
          <select
            id="sort-select"
            value={sortBy}
            onChange={(e) => onSortByChange(e.target.value as SortOption)}
          >
            <option value="time-desc">Mais recentes</option>
            <option value="mag-desc">Maior magnitude</option>
            <option value="depth-asc">Mais rasos</option>
            <option value="depth-desc">Mais profundos</option>
          </select>
        </div>
      </div>

      <div className="magnitude-row">
        <div className="chips-group" role="group" aria-label="Atalhos de magnitude mínima">
          <span className="group-caption">Magnitude mínima:</span>
          {MAGNITUDE_CHIPS.map((chip) => {
            const isActive = Math.abs(minMagnitude - chip.value) < 0.01;
            return (
              <button
                key={chip.label}
                type="button"
                className={isActive ? "chip-btn active" : "chip-btn"}
                aria-pressed={isActive}
                onClick={() => onMinMagnitudeChange(chip.value)}
              >
                {chip.label}
              </button>
            );
          })}
        </div>

        <div className="slider-group">
          <label htmlFor="mag-slider">
            Ajuste fino: <strong>M ≥ {formatNumberPtBr(minMagnitude, 1)}</strong>
          </label>
          <input
            id="mag-slider"
            type="range"
            min={0}
            max={7}
            step={0.5}
            value={minMagnitude}
            onChange={(e) => onMinMagnitudeChange(Number(e.target.value))}
          />
        </div>

        {hasActiveFilters && (
          <button type="button" className="clear-btn" onClick={onClearFilters}>
            Limpar filtros
          </button>
        )}
      </div>
    </section>
  );
}
