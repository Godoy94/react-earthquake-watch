import { afterEach, describe, expect, it, vi } from "vitest";
import {
  classifySeverity,
  fetchEarthquakes,
  normalizeUsgsFeature,
  USGS_ENDPOINTS,
} from "./usgsApi";
import { SAMPLE_USGS_RESPONSE } from "../test/fixtures";

describe("usgsApi", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("classifies severity levels across all magnitude thresholds", () => {
    expect(classifySeverity(1.2)).toBe("micro");
    expect(classifySeverity(2.0)).toBe("minor");
    expect(classifySeverity(3.9)).toBe("minor");
    expect(classifySeverity(4.0)).toBe("moderate");
    expect(classifySeverity(5.1)).toBe("strong");
    expect(classifySeverity(6.0)).toBe("major");
    expect(classifySeverity(7.8)).toBe("major");
  });

  it("normalizes a valid USGS feature into an EarthquakeEvent", () => {
    const normalized = normalizeUsgsFeature(SAMPLE_USGS_RESPONSE.features[0]);
    expect(normalized).not.toBeNull();
    expect(normalized?.id).toBe("us-major-1");
    expect(normalized?.magnitude).toBe(6.4);
    expect(normalized?.depthKm).toBe(32.5);
    expect(normalized?.latitude).toBe(38.2682);
    expect(normalized?.longitude).toBe(141.321);
    expect(normalized?.tsunami).toBe(true);
    expect(normalized?.severity).toBe("major");
  });

  it("handles null magnitude, null place, and negative depth safely", () => {
    const feature = structuredClone(SAMPLE_USGS_RESPONSE.features[4]);
    feature.properties.mag = null;
    feature.properties.place = null;
    feature.geometry.coordinates = [-155.4, 19.2, -3.5];

    const normalized = normalizeUsgsFeature(feature);
    expect(normalized?.magnitude).toBe(0);
    expect(normalized?.place).toBe("Região não informada");
    expect(normalized?.depthKm).toBe(0);
    expect(normalized?.severity).toBe("micro");
  });

  it("fetches the 24h USGS GeoJSON feed and normalizes events", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => SAMPLE_USGS_RESPONSE,
    } as Response);

    const result = await fetchEarthquakes("day");

    expect(fetchMock).toHaveBeenCalledWith(
      USGS_ENDPOINTS.day,
      expect.objectContaining({ method: "GET" }),
    );
    expect(result.events).toHaveLength(5);
    expect(result.generatedAt).toBe(1735084800000);
    expect(result.feedTitle).toBe("USGS All Earthquakes, Past Day");
  });

  it("fetches the 7-day USGS GeoJSON endpoint when period is week", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => SAMPLE_USGS_RESPONSE,
    } as Response);

    await fetchEarthquakes("week");

    expect(fetchMock).toHaveBeenCalledWith(
      USGS_ENDPOINTS.week,
      expect.objectContaining({ method: "GET" }),
    );
  });

  it("throws a pt-BR error when HTTP status is not ok", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce({
      ok: false,
      status: 503,
    } as Response);

    await expect(fetchEarthquakes("day")).rejects.toThrow("HTTP 503");
  });

  it("throws an error when payload does not contain a features array", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({ type: "FeatureCollection" }),
    } as Response);

    await expect(fetchEarthquakes("day")).rejects.toThrow("Resposta inválida");
  });
});
