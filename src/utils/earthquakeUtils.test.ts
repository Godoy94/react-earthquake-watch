import { describe, expect, it } from "vitest";
import { SAMPLE_EVENTS } from "../test/fixtures";
import {
  computeKpis,
  computeMagnitudeBuckets,
  filterEarthquakes,
  formatCoordinate,
  formatRelativeTimePtBr,
  normalizeText,
  sortEarthquakes,
} from "./earthquakeUtils";

describe("earthquakeUtils", () => {
  it("normalizes accents and whitespace for region search", () => {
    expect(normalizeText("  Valparaíso, CHILE ")).toBe("valparaiso, chile");
  });

  it("filters events by minimum magnitude", () => {
    const result = filterEarthquakes(SAMPLE_EVENTS, 4.5, "");
    expect(result.map((e) => e.id)).toEqual(["us-major-1", "us-strong-2", "us-mod-3"]);
  });

  it("filters events by region query ignoring accents and case", () => {
    const result = filterEarthquakes(SAMPLE_EVENTS, 0, "valparaiso");
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("us-strong-2");
  });

  it("combines magnitude and region filters", () => {
    const result = filterEarthquakes(SAMPLE_EVENTS, 6.0, "chile");
    expect(result).toHaveLength(0);
  });

  it("sorts events by time descending", () => {
    const sorted = sortEarthquakes([...SAMPLE_EVENTS].reverse(), "time-desc");
    expect(sorted[0].id).toBe("us-major-1");
    expect(sorted[4].id).toBe("us-micro-5");
  });

  it("sorts events by magnitude descending", () => {
    const sorted = sortEarthquakes([...SAMPLE_EVENTS].reverse(), "mag-desc");
    expect(sorted.map((e) => e.magnitude)).toEqual([6.4, 5.2, 4.5, 2.8, 1.4]);
  });

  it("sorts events by depth ascending (shallowest first)", () => {
    const sorted = sortEarthquakes(SAMPLE_EVENTS, "depth-asc");
    expect(sorted[0].id).toBe("us-minor-4");
    expect(sorted[4].id).toBe("us-mod-3");
  });

  it("sorts events by depth descending (deepest first)", () => {
    const sorted = sortEarthquakes(SAMPLE_EVENTS, "depth-desc");
    expect(sorted[0].id).toBe("us-mod-3");
    expect(sorted[4].id).toBe("us-minor-4");
  });

  it("computes KPIs accurately for populated events", () => {
    const kpis = computeKpis(SAMPLE_EVENTS);
    expect(kpis.total).toBe(5);
    expect(kpis.maxMagnitude).toBe(6.4);
    expect(kpis.maxMagnitudePlace).toBe("45 km E of Sendai, Japan");
    expect(kpis.tsunamiAlerts).toBe(1);
    expect(kpis.averageDepthKm).toBe(30.6);
  });

  it("computes empty KPIs safely when list is empty", () => {
    const kpis = computeKpis([]);
    expect(kpis).toEqual({
      total: 0,
      maxMagnitude: null,
      maxMagnitudePlace: null,
      tsunamiAlerts: 0,
      averageDepthKm: null,
    });
  });

  it("computes magnitude distribution buckets accurately", () => {
    const buckets = computeMagnitudeBuckets(SAMPLE_EVENTS);
    expect(buckets.map((b) => b.count)).toEqual([1, 1, 1, 1, 1]);
  });

  it("formats coordinates with N/S and L/O hemispheres", () => {
    expect(formatCoordinate(38.2682, "lat")).toBe("38.268° N");
    expect(formatCoordinate(-33.0472, "lat")).toBe("33.047° S");
    expect(formatCoordinate(141.321, "lon")).toBe("141.321° L");
    expect(formatCoordinate(-71.812, "lon")).toBe("71.812° O");
  });

  it("formats relative times in pt-BR", () => {
    const now = 1_700_000_000_000;
    expect(formatRelativeTimePtBr(now - 20_000, now)).toBe("agora mesmo");
    expect(formatRelativeTimePtBr(now - 15 * 60_000, now)).toBe("há 15 min");
    expect(formatRelativeTimePtBr(now - 3 * 3_600_000, now)).toBe("há 3h");
    expect(formatRelativeTimePtBr(now - 26 * 3_600_000, now)).toBe("há 1 dia");
    expect(formatRelativeTimePtBr(now - 72 * 3_600_000, now)).toBe("há 3 dias");
  });
});
