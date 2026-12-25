import type {
  EarthquakeEvent,
  EarthquakePeriod,
  SeverityLevel,
  UsgsFeature,
  UsgsFeedResponse,
} from "../types/earthquake";

export const USGS_ENDPOINTS: Record<EarthquakePeriod, string> = {
  day: "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson",
  week: "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_week.geojson",
};

export function classifySeverity(magnitude: number): SeverityLevel {
  if (magnitude >= 6.0) return "major";
  if (magnitude >= 5.0) return "strong";
  if (magnitude >= 4.0) return "moderate";
  if (magnitude >= 2.0) return "minor";
  return "micro";
}

export function normalizeUsgsFeature(feature: UsgsFeature): EarthquakeEvent | null {
  const { properties, geometry, id } = feature;
  if (!properties || !geometry || !Array.isArray(geometry.coordinates)) {
    return null;
  }

  const rawMag = typeof properties.mag === "number" && Number.isFinite(properties.mag)
    ? properties.mag
    : 0;
  const [longitude = 0, latitude = 0, rawDepth = 0] = geometry.coordinates;
  const depthKm = Number.isFinite(rawDepth) ? Math.max(0, rawDepth) : 0;

  return {
    id,
    title: properties.title || "Evento sísmico",
    place: properties.place?.trim() || "Região não informada",
    magnitude: Number(rawMag.toFixed(2)),
    magType: properties.magType || "ml",
    time: properties.time,
    updated: properties.updated,
    depthKm: Number(depthKm.toFixed(1)),
    latitude: Number(latitude.toFixed(4)),
    longitude: Number(longitude.toFixed(4)),
    tsunami: properties.tsunami === 1,
    alert: properties.alert ?? null,
    felt: properties.felt ?? null,
    significance: properties.sig ?? 0,
    status: properties.status || "automatic",
    url: properties.url || "https://earthquake.usgs.gov/",
    severity: classifySeverity(rawMag),
  };
}

export interface FetchEarthquakesResult {
  events: EarthquakeEvent[];
  generatedAt: number;
  feedTitle: string;
}

export async function fetchEarthquakes(
  period: EarthquakePeriod,
  signal?: AbortSignal,
): Promise<FetchEarthquakesResult> {
  const endpoint = USGS_ENDPOINTS[period];
  const response = await fetch(endpoint, {
    method: "GET",
    headers: { Accept: "application/json" },
    signal,
  });

  if (!response.ok) {
    throw new Error(`Falha ao consultar a API da USGS (HTTP ${response.status}).`);
  }

  const data = (await response.json()) as UsgsFeedResponse;
  if (!data || !Array.isArray(data.features)) {
    throw new Error("Resposta inválida recebida da API da USGS.");
  }

  const events = data.features
    .map(normalizeUsgsFeature)
    .filter((item): item is EarthquakeEvent => item !== null);

  return {
    events,
    generatedAt: data.metadata?.generated ?? Date.now(),
    feedTitle: data.metadata?.title ?? "USGS Earthquakes",
  };
}
