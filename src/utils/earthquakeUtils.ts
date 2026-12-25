import type {
  EarthquakeEvent,
  EarthquakeKpis,
  MagnitudeBucket,
  SeverityLevel,
  SortOption,
} from "../types/earthquake";

export const SEVERITY_LABELS: Record<SeverityLevel, string> = {
  micro: "Micro (< 2.0)",
  minor: "Leve (2.0 – 3.9)",
  moderate: "Moderado (4.0 – 4.9)",
  strong: "Forte (5.0 – 5.9)",
  major: "Severo (≥ 6.0)",
};

export const SEVERITY_SHORT_LABELS: Record<SeverityLevel, string> = {
  micro: "Micro",
  minor: "Leve",
  moderate: "Moderado",
  strong: "Forte",
  major: "Severo",
};

export function normalizeText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();
}

export function filterEarthquakes(
  events: EarthquakeEvent[],
  minMagnitude: number,
  regionQuery: string,
): EarthquakeEvent[] {
  const normalizedQuery = normalizeText(regionQuery);

  return events.filter((event) => {
    if (event.magnitude < minMagnitude) {
      return false;
    }
    if (normalizedQuery.length > 0) {
      const searchable = normalizeText(`${event.place} ${event.title}`);
      if (!searchable.includes(normalizedQuery)) {
        return false;
      }
    }
    return true;
  });
}

export function sortEarthquakes(
  events: EarthquakeEvent[],
  sortBy: SortOption,
): EarthquakeEvent[] {
  const copy = [...events];
  switch (sortBy) {
    case "mag-desc":
      return copy.sort((a, b) => b.magnitude - a.magnitude || b.time - a.time);
    case "depth-asc":
      return copy.sort((a, b) => a.depthKm - b.depthKm || b.magnitude - a.magnitude);
    case "depth-desc":
      return copy.sort((a, b) => b.depthKm - a.depthKm || b.magnitude - a.magnitude);
    case "time-desc":
    default:
      return copy.sort((a, b) => b.time - a.time);
  }
}

export function computeKpis(events: EarthquakeEvent[]): EarthquakeKpis {
  if (events.length === 0) {
    return {
      total: 0,
      maxMagnitude: null,
      maxMagnitudePlace: null,
      tsunamiAlerts: 0,
      averageDepthKm: null,
    };
  }

  let maxEvent = events[0];
  let tsunamiAlerts = 0;
  let depthSum = 0;

  for (const event of events) {
    if (event.magnitude > maxEvent.magnitude) {
      maxEvent = event;
    }
    if (event.tsunami) {
      tsunamiAlerts += 1;
    }
    depthSum += event.depthKm;
  }

  return {
    total: events.length,
    maxMagnitude: maxEvent.magnitude,
    maxMagnitudePlace: maxEvent.place,
    tsunamiAlerts,
    averageDepthKm: Number((depthSum / events.length).toFixed(1)),
  };
}

export function computeMagnitudeBuckets(events: EarthquakeEvent[]): MagnitudeBucket[] {
  const buckets: MagnitudeBucket[] = [
    { id: "micro", label: "< 2.0", min: -Infinity, max: 2.0, count: 0, severity: "micro" },
    { id: "minor", label: "2.0–3.9", min: 2.0, max: 4.0, count: 0, severity: "minor" },
    { id: "moderate", label: "4.0–4.9", min: 4.0, max: 5.0, count: 0, severity: "moderate" },
    { id: "strong", label: "5.0–5.9", min: 5.0, max: 6.0, count: 0, severity: "strong" },
    { id: "major", label: "≥ 6.0", min: 6.0, max: Infinity, count: 0, severity: "major" },
  ];

  for (const event of events) {
    const bucket = buckets.find((b) => event.magnitude >= b.min && event.magnitude < b.max);
    if (bucket) {
      bucket.count += 1;
    }
  }

  return buckets;
}

export function formatDateTimePtBr(timestamp: number): string {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(timestamp));
}

export function formatRelativeTimePtBr(timestamp: number, now: number = Date.now()): string {
  const diffMs = Math.max(0, now - timestamp);
  const diffMin = Math.floor(diffMs / 60_000);
  if (diffMin < 1) return "agora mesmo";
  if (diffMin < 60) return `há ${diffMin} min`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `há ${diffHours}h`;
  const diffDays = Math.floor(diffHours / 24);
  return diffDays === 1 ? "há 1 dia" : `há ${diffDays} dias`;
}

export function formatNumberPtBr(value: number, fractionDigits = 1): string {
  return new Intl.NumberFormat("pt-BR", {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(value);
}

export function formatCoordinate(value: number, axis: "lat" | "lon"): string {
  const hemisphere = axis === "lat" ? (value >= 0 ? "N" : "S") : value >= 0 ? "L" : "O";
  return `${Math.abs(value).toFixed(3)}° ${hemisphere}`;
}
