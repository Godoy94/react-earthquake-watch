import { useCallback, useEffect, useState } from "react";
import { fetchEarthquakes } from "../services/usgsApi";
import type { EarthquakeEvent, EarthquakePeriod } from "../types/earthquake";

interface UseEarthquakesState {
  events: EarthquakeEvent[];
  generatedAt: number | null;
  loading: boolean;
  error: string | null;
  reload: () => void;
}

export function useEarthquakes(period: EarthquakePeriod): UseEarthquakesState {
  const [events, setEvents] = useState<EarthquakeEvent[]>([]);
  const [generatedAt, setGeneratedAt] = useState<number | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [requestVersion, setRequestVersion] = useState<number>(0);

  const reload = useCallback(() => {
    setRequestVersion((prev) => prev + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const result = await fetchEarthquakes(period, controller.signal);
        if (!active) return;
        setEvents(result.events);
        setGeneratedAt(result.generatedAt);
      } catch (err: unknown) {
        if (!active) return;
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
        const message =
          err instanceof Error
            ? err.message
            : "Não foi possível carregar os dados sísmicos da USGS.";
        setError(message);
        setEvents([]);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void load();

    return () => {
      active = false;
      controller.abort();
    };
  }, [period, requestVersion]);

  return { events, generatedAt, loading, error, reload };
}
