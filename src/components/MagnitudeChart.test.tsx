import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SAMPLE_EVENTS } from "../test/fixtures";
import { computeMagnitudeBuckets } from "../utils/earthquakeUtils";
import { MagnitudeChart } from "./MagnitudeChart";

describe("MagnitudeChart", () => {
  it("renders accessible SVG chart with title and all 5 magnitude labels", () => {
    const buckets = computeMagnitudeBuckets(SAMPLE_EVENTS);
    render(<MagnitudeChart buckets={buckets} totalEvents={SAMPLE_EVENTS.length} />);

    const svg = screen.getByRole("img", { name: /Gráfico de distribuição de magnitude/i });
    expect(svg).toBeInTheDocument();
    expect(screen.getByText("< 2.0")).toBeInTheDocument();
    expect(screen.getByText("2.0–3.9")).toBeInTheDocument();
    expect(screen.getByText("4.0–4.9")).toBeInTheDocument();
    expect(screen.getByText("5.0–5.9")).toBeInTheDocument();
    expect(screen.getByText("≥ 6.0")).toBeInTheDocument();
  });

  it("displays the total event count in the subtitle", () => {
    const buckets = computeMagnitudeBuckets(SAMPLE_EVENTS);
    render(<MagnitudeChart buckets={buckets} totalEvents={5} />);
    expect(screen.getByText(/5 no filtro/i)).toBeInTheDocument();
  });
});
