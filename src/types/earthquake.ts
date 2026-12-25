export type EarthquakePeriod = "day" | "week";

export type SortOption = "time-desc" | "mag-desc" | "depth-asc" | "depth-desc";

export type SeverityLevel = "micro" | "minor" | "moderate" | "strong" | "major";

export interface UsgsFeatureProperties {
  mag: number | null;
  place: string | null;
  time: number;
  updated: number;
  url: string;
  felt: number | null;
  cdi: number | null;
  mmi: number | null;
  alert: string | null;
  status: string;
  tsunami: number;
  sig: number;
  title: string;
  magType: string | null;
}

export interface UsgsFeature {
  id: string;
  type: "Feature";
  properties: UsgsFeatureProperties;
  geometry: {
    type: "Point";
    coordinates: [number, number, number]; // [longitude, latitude, depthKm]
  };
}

export interface UsgsFeedResponse {
  type: "FeatureCollection";
  metadata: {
    generated: number;
    url: string;
    title: string;
    status: number;
    count: number;
  };
  features: UsgsFeature[];
}

export interface EarthquakeEvent {
  id: string;
  title: string;
  place: string;
  magnitude: number;
  magType: string;
  time: number;
  updated: number;
  depthKm: number;
  latitude: number;
  longitude: number;
  tsunami: boolean;
  alert: string | null;
  felt: number | null;
  significance: number;
  status: string;
  url: string;
  severity: SeverityLevel;
}

export interface MagnitudeBucket {
  id: string;
  label: string;
  min: number;
  max: number;
  count: number;
  severity: SeverityLevel;
}

export interface EarthquakeKpis {
  total: number;
  maxMagnitude: number | null;
  maxMagnitudePlace: string | null;
  tsunamiAlerts: number;
  averageDepthKm: number | null;
}
