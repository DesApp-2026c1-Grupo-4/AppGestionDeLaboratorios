import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ThemeProvider } from "@mui/material/styles";
import { DetallePedido } from "../../pages/DetallePedido";
import { theme } from "../../theme";
import { apiPedidos } from "../../services/api";
import { getCurrentUser } from "../../utils/auth";

const mockNavigate = vi.fn();
let consoleErrorSpy: ReturnType<typeof vi.spyOn>;

vi.mock("@mui/icons-material", () => ({
  ArrowBack: () => null,
  BiotechOutlined: () => null,
  CheckCircle: () => null,
  ContentCopy: () => <span data-testid="copy-icon" />,
  Inventory2Outlined: () => null,
  PrecisionManufacturingOutlined: () => null,
  ScienceOutlined: () => null,
  AssignmentTurnedIn: () => null,
}));

vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual<typeof import("react-router-dom")>("react-router-dom");
  return {
    ...actual,
    useNavigate: () => mockNavigate,
    useParams: () => ({ id: "12" }),
  };
});

vi.mock("../../utils/auth", () => ({
  getCurrentUser: vi.fn(() => ({ role: "Gestor" })),
}));

vi.mock("../../services/api", () => ({
  apiPedidos: {
    getById: vi.fn(),
    getRecursosAgrupadosPedido: vi.fn(),
  },
}));

vi.mock("../../components/DetallesGenerales", () => ({
  DetallesGenerales: () => <div data-testid="detalles-generales" />,
}));

vi.mock("../../components/SeccionRecursos", () => ({
  SeccionRecursos: (props: { titulo: string; items: Array<{ nombre: string; cantidad: number }> }) => (
    <div data-testid={`seccion-${props.titulo.toLowerCase()}`}>
      {props.items.length}
    </div>
  ),
}));

vi.mock("../../components/HistorialCambios", () => ({
  HistorialCambios: () => <div data-testid="historial-cambios" />,
}));

function renderDetalle() {
  return render(
    <ThemeProvider theme={theme}>
      <DetallePedido />
    </ThemeProvider>
  );
}

describe("DetallePedido page", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockNavigate.mockReset();
    consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => {
      // silence expected error logs in negative-path tests
    });
    vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  });

  afterEach(() => {
    consoleErrorSpy.mockRestore();
  });

  it("muestra loader durante carga", () => {
    vi.mocked(apiPedidos.getById).mockImplementation(() => new Promise(() => {}));
    vi.mocked(apiPedidos.getRecursosAgrupadosPedido).mockImplementation(() => new Promise(() => {}));

    renderDetalle();

    expect(screen.getByRole("progressbar")).toBeInTheDocument();
  });

  it("muestra error si falla la carga", async () => {
    vi.mocked(apiPedidos.getById).mockRejectedValue(new Error("404"));
    vi.mocked(apiPedidos.getRecursosAgrupadosPedido).mockResolvedValue({
      id: 12,
      estado: "Pendiente",
      equipos: [],
      materiales: [],
      reactivos: [],
    });

    renderDetalle();

    expect(await screen.findByText("Error al cargar el pedido")).toBeInTheDocument();
    expect(screen.getByText("404")).toBeInTheDocument();
  });

  it("muestra detalle, secciones y justificacion cuando corresponde", async () => {
    vi.mocked(apiPedidos.getById).mockResolvedValue({
      id: 12,
      fecha: "2026-06-10",
      jornada: "Mañana",
      actividad: "Practica",
      cantidadAlumnos: 20,
      estado: "Aceptado",
      justificacion: "Aprobado por disponibilidad",
      docente: { id: 1, nombre: "Docente" },
      laboratorio: { id: 1, nombre: "Lab A", capacidad: 30, edificio: { id: 1, nombre: "A", ubicacion: "PB" } },
      pedidoRecursos: [],
    });

    vi.mocked(apiPedidos.getRecursosAgrupadosPedido).mockResolvedValue({
      id: 12,
      estado: "Aceptado",
      equipos: [{ recursoId: 1, nombre: "Microscopio", cantidad: 2 }],
      materiales: [{ recursoId: 2, nombre: "Vaso", cantidad: 5 }],
      reactivos: [],
    });

    renderDetalle();

    expect(await screen.findByText("Pedido #12")).toBeInTheDocument();
    expect(screen.getByTestId("detalles-generales")).toBeInTheDocument();
    expect(screen.getByTestId("historial-cambios")).toBeInTheDocument();
    expect(screen.getByText("Aprobado por disponibilidad")).toBeInTheDocument();
    expect(screen.getByText("2 ítems")).toBeInTheDocument();
    expect(screen.getByText("7 unidades")).toBeInTheDocument();
  });

  it("permite volver al listado", async () => {
    const user = userEvent.setup();
    vi.mocked(apiPedidos.getById).mockResolvedValue({
      id: 12,
      fecha: "2026-06-10",
      jornada: "Mañana",
      actividad: "Practica",
      cantidadAlumnos: 20,
      estado: "Pendiente",
      docente: { id: 1, nombre: "Docente" },
      laboratorio: { id: 1, nombre: "Lab A", capacidad: 30, edificio: { id: 1, nombre: "A", ubicacion: "PB" } },
      pedidoRecursos: [],
    });
    vi.mocked(apiPedidos.getRecursosAgrupadosPedido).mockResolvedValue({
      id: 12,
      estado: "Pendiente",
      equipos: [],
      materiales: [],
      reactivos: [],
    });

    renderDetalle();

    await screen.findByText("Pedido #12");
    await user.click(screen.getByTestId("volver-button"));

    expect(mockNavigate).toHaveBeenCalledWith("/pedidos");
  });

  it("no muestra justificacion en estado pendiente", async () => {
    vi.mocked(apiPedidos.getById).mockResolvedValue({
      id: 12,
      fecha: "2026-06-10",
      jornada: "Mañana",
      actividad: "Practica",
      cantidadAlumnos: 20,
      estado: "Pendiente",
      justificacion: "Texto que no debe mostrarse",
      docente: { id: 1, nombre: "Docente" },
      laboratorio: { id: 1, nombre: "Lab A", capacidad: 30, edificio: { id: 1, nombre: "A", ubicacion: "PB" } },
      pedidoRecursos: [],
    });
    vi.mocked(apiPedidos.getRecursosAgrupadosPedido).mockResolvedValue({
      id: 12,
      estado: "Pendiente",
      equipos: [],
      materiales: [],
      reactivos: [],
    });

    renderDetalle();

    await screen.findByText("Pedido #12");
    expect(screen.queryByText("Justificación de Evaluación")).not.toBeInTheDocument();
    expect(screen.queryByText("Texto que no debe mostrarse")).not.toBeInTheDocument();
  });

  it("copia el ID del pedido al portapapeles", async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });

    vi.mocked(apiPedidos.getById).mockResolvedValue({
      id: 12,
      fecha: "2026-06-10",
      jornada: "Mañana",
      actividad: "Practica",
      cantidadAlumnos: 20,
      estado: "Pendiente",
      docente: { id: 1, nombre: "Docente" },
      laboratorio: { id: 1, nombre: "Lab A", capacidad: 30, edificio: { id: 1, nombre: "A", ubicacion: "PB" } },
      pedidoRecursos: [],
    });
    vi.mocked(apiPedidos.getRecursosAgrupadosPedido).mockResolvedValue({
      id: 12,
      estado: "Pendiente",
      equipos: [],
      materiales: [],
      reactivos: [],
    });

    renderDetalle();

    await screen.findByText("Pedido #12");
    const copyButton = screen.getByTestId("copy-icon").closest("button");
    expect(copyButton).not.toBeNull();

    await user.click(copyButton as HTMLButtonElement);

    expect(writeText).toHaveBeenCalledWith("12");
  });

  it("usa ruta de volver para docente", async () => {
    const user = userEvent.setup();
    vi.mocked(getCurrentUser).mockReturnValue({ role: "Docente" } as any);

    vi.mocked(apiPedidos.getById).mockResolvedValue({
      id: 12,
      fecha: "2026-06-10",
      jornada: "Mañana",
      actividad: "Practica",
      cantidadAlumnos: 20,
      estado: "Pendiente",
      docente: { id: 1, nombre: "Docente" },
      laboratorio: { id: 1, nombre: "Lab A", capacidad: 30, edificio: { id: 1, nombre: "A", ubicacion: "PB" } },
      pedidoRecursos: [],
    });
    vi.mocked(apiPedidos.getRecursosAgrupadosPedido).mockResolvedValue({
      id: 12,
      estado: "Pendiente",
      equipos: [],
      materiales: [],
      reactivos: [],
    });

    renderDetalle();

    await screen.findByText("Pedido #12");
    await user.click(screen.getByTestId("volver-button"));

    expect(mockNavigate).toHaveBeenCalledWith("/docente/mis-pedidos");
  });

  it("muestra etiqueta de estado sin mapear", async () => {
    vi.mocked(apiPedidos.getById).mockResolvedValue({
      id: 12,
      fecha: "2026-06-10",
      jornada: "Mañana",
      actividad: "Practica",
      cantidadAlumnos: 20,
      estado: "Completado",
      docente: { id: 1, nombre: "Docente" },
      laboratorio: { id: 1, nombre: "Lab A", capacidad: 30, edificio: { id: 1, nombre: "A", ubicacion: "PB" } },
      pedidoRecursos: [],
    });
    vi.mocked(apiPedidos.getRecursosAgrupadosPedido).mockResolvedValue({
      id: 12,
      estado: "Completado",
      equipos: [],
      materiales: [],
      reactivos: [],
    });

    renderDetalle();

    expect(await screen.findByText("Pedido #12")).toBeInTheDocument();
    expect(screen.getAllByText("Completado").length).toBeGreaterThan(0);
  });
});
