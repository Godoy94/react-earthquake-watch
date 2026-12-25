import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import App from "./App";
import { USGS_ENDPOINTS } from "./services/usgsApi";
import { SAMPLE_USGS_RESPONSE } from "./test/fixtures";

function mockSuccessFetch(payload = SAMPLE_USGS_RESPONSE) {
  return vi.spyOn(globalThis, "fetch").mockResolvedValue({
    ok: true,
    status: 200,
    json: async () => payload,
  } as Response);
}

describe("App (Sismo Radar)", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("shows loading state initially and then renders KPIs, chart, and events", async () => {
    mockSuccessFetch();
    render(<App />);

    expect(screen.getByText(/Carregando registros sísmicos/i)).toBeInTheDocument();

    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: /Ver detalhes do tremor de magnitude 6.4/i }),
      ).toBeInTheDocument();
    });

    expect(screen.getByText("18 km W of Valparaíso, Chile")).toBeInTheDocument();
    expect(screen.getByText("M 6,4")).toBeInTheDocument();
    expect(screen.getByText("30,6 km")).toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: /Gráfico de distribuição de magnitude/i }),
    ).toBeInTheDocument();
  });

  it("renders error state and retries when clicking Tentar novamente", async () => {
    const user = userEvent.setup();
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce({ ok: false, status: 500 } as Response)
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => SAMPLE_USGS_RESPONSE,
      } as Response);

    render(<App />);

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent(/Não foi possível carregar os dados sísmicos/i);

    await user.click(screen.getByRole("button", { name: /Tentar novamente/i }));

    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: /Ver detalhes do tremor de magnitude 6.4/i }),
      ).toBeInTheDocument();
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("switches period between 24h and 7 days and fetches the weekly feed", async () => {
    const user = userEvent.setup();
    const fetchMock = mockSuccessFetch();
    render(<App />);

    await screen.findByRole("button", { name: /Ver detalhes do tremor de magnitude 6.4/i });

    await user.click(screen.getByRole("button", { name: /Últimos 7 dias/i }));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        USGS_ENDPOINTS.week,
        expect.objectContaining({ method: "GET" }),
      );
    });
  });

  it("filters events by magnitude chip and range slider", async () => {
    const user = userEvent.setup();
    mockSuccessFetch();
    render(<App />);

    await screen.findByText("3 km SW of Pahala, Hawaii");

    await user.click(screen.getByRole("button", { name: "≥ 4.5" }));
    expect(
      screen.getByRole("button", { name: /Ver detalhes do tremor de magnitude 6.4/i }),
    ).toBeInTheDocument();
    expect(screen.getByText("120 km S of Anchorage, Alaska")).toBeInTheDocument();
    expect(screen.queryByText("3 km SW of Pahala, Hawaii")).not.toBeInTheDocument();

    const slider = screen.getByLabelText(/Ajuste fino/i);
    fireEvent.change(slider, { target: { value: "6" } });
    expect(
      screen.getByRole("button", { name: /Ver detalhes do tremor de magnitude 6.4/i }),
    ).toBeInTheDocument();
    expect(screen.queryByText("120 km S of Anchorage, Alaska")).not.toBeInTheDocument();
  });

  it("filters by region search and shows empty state with clear filters button", async () => {
    const user = userEvent.setup();
    mockSuccessFetch();
    render(<App />);

    await screen.findByRole("button", { name: /Ver detalhes do tremor de magnitude 6.4/i });

    const input = screen.getByLabelText(/Buscar por região ou local/i);
    await user.type(input, "Região Inexistente XYZ");

    expect(screen.getByText(/Nenhum evento encontrado/i)).toBeInTheDocument();

    await user.click(screen.getAllByRole("button", { name: /Limpar filtros/i })[0]);
    expect(
      screen.getByRole("button", { name: /Ver detalhes do tremor de magnitude 6.4/i }),
    ).toBeInTheDocument();
  });

  it("sorts events by depth ascending when selecting Mais rasos", async () => {
    const user = userEvent.setup();
    mockSuccessFetch();
    render(<App />);

    await screen.findByRole("button", { name: /Ver detalhes do tremor de magnitude 6.4/i });

    await user.selectOptions(screen.getByLabelText(/Ordenar eventos/i), "depth-asc");

    const items = screen.getAllByRole("button", { name: /Ver detalhes do tremor/i });
    expect(items[0]).toHaveAccessibleName(/Ridgecrest, California/i);
  });

  it("opens and closes the detail modal when clicking an earthquake event", async () => {
    const user = userEvent.setup();
    mockSuccessFetch();
    render(<App />);

    const eventButton = await screen.findByRole("button", {
      name: /Ver detalhes do tremor de magnitude 6.4/i,
    });
    await user.click(eventButton);

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText(/Abrir relatório na USGS/i)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Fechar detalhes do evento/i }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
