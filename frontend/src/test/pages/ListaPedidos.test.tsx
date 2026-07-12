import { render, screen, within, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ListaPedidos } from "../../pages/ListaPedidos";
import { apiPedidos } from "../../services/api";
import { getCurrentUser } from "../../utils/auth";

const mockNavigate = vi.fn();

vi.mock("@mui/icons-material", () => ({
  FilterListOutlined: () => null,
  SearchOutlined: () => null,
  SortOutlined: () => null,
  AddOutlined: () => null,
  CloseOutlined: () => null,
  VisibilityOutlined: () => null,
  EditOutlined: () => null,
  AssignmentOutlined: () => null,
  RateReviewOutlined: () => null,
  AssignmentReturnedOutlined: () => null,
  ChevronLeft: () => null,
  ChevronRight: () => null,
  __esModule: true,
}));

vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual<typeof import("react-router-dom")>("react-router-dom");
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

vi.mock("../../utils/auth", () => ({
  getCurrentUser: vi.fn(),
}));

vi.mock("../../services/api", () => ({
  apiPedidos: {
    getAll: vi.fn(),
    updateEstado: vi.fn(),
  },
}));

vi.mock("../../components/FiltroPedidosDialog", () => ({
  default: (props: {
    open: boolean;
    onClose: () => void;
    onApply: (fecha?: string, estado?: string) => void;
    onClear?: () => void;
  }) => (
    <div data-testid="filtro-dialog">
      <span>{String(props.open)}</span>
      <button type="button" onClick={() => props.onApply("2026-06-01", "Pendiente")}>aplicar-filtro</button>
      <button type="button" onClick={() => props.onClear?.()}>limpiar-filtro-dialog</button>
      <button type="button" onClick={props.onClose}>cerrar-filtro</button>
    </div>
  ),
}));

function pedidoBase(id: number, estado: string) {
  return {
    id,
    fecha: "2026-06-10",
    jornada: "Mañana",
    actividad: "Practica",
    cantidadAlumnos: 20,
    estado,
    docente: { id: 1, nombre: `Docente ${id}` },
    laboratorio: { id: 1, nombre: "Lab A", capacidad: 30, edificio: { id: 1, nombre: "A", ubicacion: "PB" } },
    pedidoRecursos: [],
  };
}

describe("ListaPedidos page", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockNavigate.mockReset();
    vi.mocked(getCurrentUser).mockReturnValue({ role: "Gestor" } as any);
    vi.spyOn(console, "error").mockImplementation(() => {
      // silence expected error logs from negative-path tests
    });
  });

  it("muestra spinner mientras carga", () => {
    vi.mocked(apiPedidos.getAll).mockImplementation(() => new Promise(() => {}));

    render(<ListaPedidos />);

    expect(screen.getByRole("progressbar")).toBeInTheDocument();
  });

  it("muestra mensaje cuando no hay pedidos", async () => {
    vi.mocked(apiPedidos.getAll).mockResolvedValue({
      data: [],
      meta: { total: 0, page: 1, limit: 10, totalPages: 0 },
    });

    render(<ListaPedidos />);

    const mensajes = await screen.findAllByText("No se encontraron pedidos con los filtros aplicados.");
    expect(mensajes.length).toBeGreaterThan(0);
  });

  it("permite ver detalle, editar y ver tareas segun estado", async () => {
    const user = userEvent.setup();
    vi.mocked(apiPedidos.getAll).mockResolvedValue({
      data: [pedidoBase(1, "Pendiente"), pedidoBase(2, "Aceptado")],
      meta: { total: 2, page: 1, limit: 10, totalPages: 1 },
    });

    render(<ListaPedidos />);

    const docentes = await screen.findAllByText("Docente 1");
    expect(docentes.length).toBeGreaterThan(0);

    const pendienteCell = screen.getAllByText("Pendiente")[0];
    const pendienteRow = pendienteCell.closest("tr");
    expect(pendienteRow).not.toBeNull();

    const acceptedCell = screen.getAllByText("Aceptado")[0];
    const acceptedRow = acceptedCell.closest("tr");
    expect(acceptedRow).not.toBeNull();

    const pendingButtons = within(pendienteRow as HTMLElement).getAllByRole("button");
    await user.click(pendingButtons[0]);
    await user.click(pendingButtons[1]);

    const acceptedButtons = within(acceptedRow as HTMLElement).getAllByRole("button");
    await user.click(acceptedButtons[1]);

    expect(mockNavigate).toHaveBeenCalledWith("/pedidos/1");
    expect(mockNavigate).toHaveBeenCalledWith("/pedidos/1/editar");
    expect(mockNavigate).toHaveBeenCalledWith("/pedidos/2/tareas");
  });

  it("al evaluar un pendiente cambia estado y navega a evaluacion", async () => {
    const user = userEvent.setup();
    vi.mocked(apiPedidos.getAll).mockResolvedValue({
      data: [pedidoBase(5, "Pendiente")],
      meta: { total: 1, page: 1, limit: 10, totalPages: 1 },
    });
    vi.mocked(apiPedidos.updateEstado).mockResolvedValue(pedidoBase(5, "En Curso"));

    render(<ListaPedidos />);

    const docentes = await screen.findAllByText("Docente 5");
    expect(docentes.length).toBeGreaterThan(0);

    const pendienteCell = screen.getAllByText("Pendiente")[0];
    const pendienteRow = pendienteCell.closest("tr");
    const pendingButtons = within(pendienteRow as HTMLElement).getAllByRole("button");

    await user.click(pendingButtons[2]);

    await waitFor(() => {
      expect(apiPedidos.updateEstado).toHaveBeenCalledWith(5, "En Curso");
    });
    expect(mockNavigate).toHaveBeenCalledWith("/pedidos/5/evaluacion");
  });

  it("si falla updateEstado no navega a evaluacion", async () => {
    const user = userEvent.setup();
    vi.mocked(apiPedidos.getAll).mockResolvedValue({
      data: [pedidoBase(6, "Pendiente")],
      meta: { total: 1, page: 1, limit: 10, totalPages: 1 },
    });
    vi.mocked(apiPedidos.updateEstado).mockRejectedValue(new Error("update failed"));

    render(<ListaPedidos />);

    await screen.findAllByText("Docente 6");
    const pendienteCell = screen.getAllByText("Pendiente")[0];
    const pendienteRow = pendienteCell.closest("tr");
    const pendingButtons = within(pendienteRow as HTMLElement).getAllByRole("button");

    await user.click(pendingButtons[2]);

    await waitFor(() => {
      expect(apiPedidos.updateEstado).toHaveBeenCalledWith(6, "En Curso");
    });
    expect(mockNavigate).not.toHaveBeenCalledWith("/pedidos/6/evaluacion");
  });

  it("aplica filtros y refresca la consulta con fecha y estado", async () => {
    const user = userEvent.setup();
    vi.mocked(apiPedidos.getAll).mockResolvedValue({
      data: [pedidoBase(8, "Pendiente")],
      meta: { total: 1, page: 1, limit: 10, totalPages: 1 },
    });

    render(<ListaPedidos />);

    await screen.findAllByText("Docente 8");
    await user.click(screen.getByRole("button", { name: "Filtrar" }));
    await user.click(screen.getByRole("button", { name: "aplicar-filtro" }));

    await waitFor(() => {
      expect(apiPedidos.getAll).toHaveBeenLastCalledWith(
        expect.objectContaining({
          page: 1,
          limit: 10,
          estado: "Pendiente",
          fecha: "2026-06-01",
          docenteId: undefined,
        })
      );
    });
  });

  it("con hideEstadoControl limpia solo fecha y conserva estado", async () => {
    const user = userEvent.setup();
    vi.mocked(apiPedidos.getAll).mockResolvedValue({
      data: [pedidoBase(9, "Pendiente")],
      meta: { total: 1, page: 1, limit: 10, totalPages: 1 },
    });

    render(<ListaPedidos initialEstado="Pendiente" hideEstadoControl />);

    await screen.findAllByText("Docente 9");
    await user.click(screen.getByRole("button", { name: "Filtrar" }));
    await user.click(screen.getByRole("button", { name: "aplicar-filtro" }));
    await user.click(screen.getByRole("button", { name: "limpiar-filtro-dialog" }));

    await waitFor(() => {
      expect(apiPedidos.getAll).toHaveBeenLastCalledWith(
        expect.objectContaining({
          estado: "Pendiente",
          fecha: undefined,
          page: 1,
        })
      );
    });
  });

  it("oculta accion de evaluar cuando la vista es de docente", async () => {
    vi.mocked(apiPedidos.getAll).mockResolvedValue({
      data: [pedidoBase(11, "Pendiente")],
      meta: { total: 1, page: 1, limit: 10, totalPages: 1 },
    });

    render(<ListaPedidos docenteId={44} />);

    // When docenteId is provided, the docente column is not rendered
    // Check for the Pendiente status instead
    await waitFor(() => {
      expect(document.body.textContent).toContain("Pendiente");
    });

    const pendienteCell = screen.getAllByText("Pendiente")[0];
    const pendienteRow = pendienteCell.closest("tr");
    const pendingButtons = within(pendienteRow as HTMLElement).getAllByRole("button");

    expect(pendingButtons.length).toBe(2);
  });

  it("oculta filtros cuando hideFilters es true", async () => {
    vi.mocked(apiPedidos.getAll).mockResolvedValue({
      data: [pedidoBase(20, "Pendiente")],
      meta: { total: 1, page: 1, limit: 10, totalPages: 1 },
    });

    render(<ListaPedidos hideFilters />);

    await screen.findAllByText("Docente 20");
    expect(screen.queryByRole("button", { name: "Filtrar" })).not.toBeInTheDocument();
  });

  it("no muestra boton evaluar para mantenimiento", async () => {
    vi.mocked(getCurrentUser).mockReturnValue({ role: "Mantenimiento" } as any);
    vi.mocked(apiPedidos.getAll).mockResolvedValue({
      data: [pedidoBase(21, "Pendiente")],
      meta: { total: 1, page: 1, limit: 10, totalPages: 1 },
    });

    render(<ListaPedidos />);

    await screen.findAllByText("Docente 21");
    const pendienteCell = screen.getAllByText("Pendiente")[0];
    const pendienteRow = pendienteCell.closest("tr");
    const pendingButtons = within(pendienteRow as HTMLElement).getAllByRole("button");
    expect(pendingButtons.length).toBe(2);
  });

  it("maneja error de API sin romper la pantalla", async () => {
    vi.mocked(apiPedidos.getAll).mockRejectedValue(new Error("fallo api"));

    render(<ListaPedidos />);

    await waitFor(() => {
      expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
    });
    expect(screen.getAllByText("No se encontraron pedidos con los filtros aplicados.").length).toBeGreaterThan(0);
  });

  it("permite cambiar pagina y cantidad por pagina", async () => {
    const user = userEvent.setup();
    vi.mocked(apiPedidos.getAll).mockResolvedValue({
      data: [pedidoBase(30, "Pendiente")],
      meta: { total: 40, page: 1, limit: 10, totalPages: 4 },
    });

    render(<ListaPedidos />);

    await screen.findAllByText("Docente 30");

    // Test changing rows per page
    const rowsSelects = screen.getAllByRole("combobox");
    await user.click(rowsSelects[0]);
    await user.click(screen.getAllByRole("option", { name: "25" })[0]);

    await waitFor(() => {
      expect(apiPedidos.getAll).toHaveBeenCalledWith(expect.objectContaining({ limit: 25, page: 1 }));
    });
  });

  it("ejecuta acciones desde tarjetas mobile", async () => {
    const user = userEvent.setup();
    vi.mocked(apiPedidos.getAll).mockResolvedValue({
      data: [pedidoBase(40, "Pendiente"), pedidoBase(41, "Aceptado")],
      meta: { total: 2, page: 1, limit: 10, totalPages: 1 },
    });

    render(<ListaPedidos />);

    await screen.findAllByText("Docente 40");

    const docente40Nodes = screen.getAllByText("Docente 40");
    const docente41Nodes = screen.getAllByText("Docente 41");
    const mobileCard40 = docente40Nodes.find((n) => n.closest(".MuiPaper-root"))?.closest(".MuiPaper-root");
    const mobileCard41 = docente41Nodes.find((n) => n.closest(".MuiPaper-root"))?.closest(".MuiPaper-root");

    expect(mobileCard40).not.toBeNull();
    expect(mobileCard41).not.toBeNull();

    const card40Buttons = within(mobileCard40 as HTMLElement).getAllByRole("button");
    await user.click(card40Buttons[0]);
    await user.click(card40Buttons[1]);

    const card41Buttons = within(mobileCard41 as HTMLElement).getAllByRole("button");
    expect(card41Buttons.length).toBeGreaterThan(0);

    expect(mockNavigate).toHaveBeenCalledWith("/pedidos/40");
    expect(mockNavigate).toHaveBeenCalledWith("/pedidos/40/editar");
  });

  it("renderiza chips de estados y jornadas alternativas", async () => {
    vi.mocked(apiPedidos.getAll).mockResolvedValue({
      data: [
        { ...pedidoBase(50, "Rechazado"), jornada: "Tarde" },
        { ...pedidoBase(51, "En Curso"), jornada: "Noche" },
      ],
      meta: { total: 2, page: 1, limit: 10, totalPages: 1 },
    });

    render(<ListaPedidos />);

    await screen.findAllByText("Docente 50");
    expect(screen.getAllByText("Rechazado").length).toBeGreaterThan(0);
    expect(screen.getAllByText("En Curso").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Tarde").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Noche").length).toBeGreaterThan(0);
  });
});
