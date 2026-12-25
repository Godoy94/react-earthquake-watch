import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { SAMPLE_EVENTS } from "../test/fixtures";
import { EarthquakeModal } from "./EarthquakeModal";

describe("EarthquakeModal", () => {
  it("renders nothing when event is null", () => {
    const { container } = render(<EarthquakeModal event={null} onClose={vi.fn()} />);
    expect(container.firstChild).toBeNull();
  });

  it("displays coordinates, depth, tsunami status, and USGS external link", () => {
    render(<EarthquakeModal event={SAMPLE_EVENTS[0]} onClose={vi.fn()} />);

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText("45 km E of Sendai, Japan")).toBeInTheDocument();
    expect(screen.getByText("38.268° N")).toBeInTheDocument();
    expect(screen.getByText("141.321° L")).toBeInTheDocument();
    expect(screen.getByText("32,5 km")).toBeInTheDocument();
    expect(screen.getByText(/Sim — verificar boletim oficial/i)).toBeInTheDocument();

    const usgsLink = screen.getByRole("link", { name: /Abrir relatório na USGS/i });
    expect(usgsLink).toHaveAttribute(
      "href",
      "https://earthquake.usgs.gov/earthquakes/eventpage/us-major-1",
    );
  });

  it("calls onClose when clicking the close button or pressing Escape", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<EarthquakeModal event={SAMPLE_EVENTS[1]} onClose={onClose} />);

    await user.click(screen.getByRole("button", { name: /Fechar detalhes do evento/i }));
    expect(onClose).toHaveBeenCalledTimes(1);

    fireEvent.keyDown(window, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(2);
  });
});
