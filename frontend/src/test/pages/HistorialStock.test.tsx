import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { HistorialStock } from "../../pages/HistorialStock";

const mockNavigate = vi.fn();
const pdfMocks = vi.hoisted(() => ({
  saveMock: vi.fn(),
  splitTextToSizeMock: vi.fn((text: string) => [text]),
  textMock: vi.fn(),
  roundedRectMock: vi.fn(),
  setFillColorMock: vi.fn(),
  setDrawColorMock: vi.fn(),
  setLineWidthMock: vi.fn(),
  addPageMock: vi.fn(),
}));

vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual<typeof import("react-router-dom")>("react-router-dom");
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

vi.mock("jspdf", () => ({
  jsPDF: class {
    save = pdfMocks.saveMock;
    splitTextToSize = pdfMocks.splitTextToSizeMock;
    setFont = vi.fn();
    setFontSize = vi.fn();
    setTextColor = vi.fn();
    setFillColor = pdfMocks.setFillColorMock;
    setDrawColor = pdfMocks.setDrawColorMock;
    setLineWidth = pdfMocks.setLineWidthMock;
    text = pdfMocks.textMock;
    addPage = pdfMocks.addPageMock;
    roundedRect = pdfMocks.roundedRectMock;
    internal = {
      pageSize: {
        getWidth: () => 595,
        getHeight: () => 842,
      },
    };
  },
}));

vi.mock("@mui/icons-material", () => ({
  ArrowBack: () => null,
  DownloadOutlined: () => null,
  Inventory2Outlined: () => null,
  ScienceOutlined: () => null,
}));

vi.mock("../../services/api", () => ({
  apiRecursos: { getById: vi.fn() },
  apiStock: { getHistorial: vi.fn(), getByRecursoId: vi.fn() },
}));

import { apiRecursos, apiStock } from "../../services/api";

const recursoMaterial = {
  id: 1,
  nombre: "Alcohol 70%",
  tipo: { id: 1, nombre: "material" },
  edificio: { id: 2, nombre: "Edificio Central" },
  unidad: "litro",
};

const recursoReactivo = {
  id: 2,
  nombre: "Ácido clorhídrico",
  tipo: { id: 2, nombre: "reactivo" },
  edificio: { id: 3, nombre: "Edificio Química" },
  unidad: "ml",
};

const recursoEquipo = {
  id: 3,
  nombre: "Microscopio",
  tipo: { id: 3, nombre: "equipo" },
  edificio: { id: 4, nombre: "Edificio Física" },
  unidad: "unidad",
};

const movimientosBase = [
  { id: 1, recursoId: 1, cantidad: 10, tipo: "ingreso", fecha: "2026-05-01T10:00:00.000Z" },
  { id: 2, recursoId: 1, cantidad: 4, tipo: "desecho", fecha: "2026-05-02T10:00:00.000Z" },
  { id: 3, recursoId: 1, cantidad: 3, tipo: "en_uso", fecha: "2026-05-03T10:00:00.000Z" },
  { id: 4, recursoId: 1, cantidad: 2, tipo: "rotura", fecha: "2026-05-04T10:00:00.000Z" },
  { id: 5, recursoId: 1, cantidad: 1, tipo: "expirado", fecha: "2026-05-05T10:00:00.000Z" },
] as const;

function renderHistorial(id = "1") {
  return render(
    <MemoryRouter initialEntries={[`/historial/${id}`]}>
      <Routes>
        <Route path="/historial/:id" element={<HistorialStock />} />
      </Routes>
    </MemoryRouter>,
  );
}

function mockApiSuccess({ recurso, movimientos = movimientosBase, stockActual = 23 }: { recurso: typeof recursoMaterial | typeof recursoReactivo | typeof recursoEquipo; movimientos?: typeof movimientosBase | []; stockActual?: number | null; }) {
  vi.mocked(apiRecursos.getById).mockResolvedValue(recurso as any);
  vi.mocked(apiStock.getHistorial).mockResolvedValue(movimientos as any);
  vi.mocked(apiStock.getByRecursoId).mockResolvedValue(
    stockActual === null
      ? null
      : [{ recursoId: recurso.id, cantidadActual: stockActual, edificio: { id: 2, nombre: "Edificio Central" } }] as any,
  );
}

describe("HistorialStock", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockNavigate.mockReset();
    pdfMocks.saveMock.mockReset();
    pdfMocks.splitTextToSizeMock.mockImplementation((text: string) => [text]);
    pdfMocks.textMock.mockReset();
  });

  it("muestra spinner mientras carga", () => {
    vi.mocked(apiRecursos.getById).mockReturnValue(new Promise(() => {}) as any);

    renderHistorial();

    expect(screen.getByRole("progressbar")).toBeInTheDocument();
  });

  it("muestra error cuando falla la API", async () => {
    vi.mocked(apiRecursos.getById).mockRejectedValue(new Error("Recurso no encontrado"));

    renderHistorial();

    expect(await screen.findByText("Recurso no encontrado")).toBeInTheDocument();
  });

  it("muestra estado vacio cuando no hay movimientos", async () => {
    mockApiSuccess({ recurso: recursoMaterial, movimientos: [], stockActual: 0 });

    renderHistorial();

    expect(await screen.findByText("Alcohol 70%")).toBeInTheDocument();
    expect(screen.getByText("Sin movimientos registrados.")).toBeInTheDocument();
    expect(screen.getByText("Stock actual").closest("div")).toHaveTextContent("0");
  });

  it("renderiza el encabezado y el resumen con movimientos", async () => {
    mockApiSuccess({ recurso: recursoMaterial, stockActual: 23 });

    renderHistorial();

    expect(await screen.findByText("Alcohol 70%")).toBeInTheDocument();
    expect(screen.getByText("Historial de movimientos de stock")).toBeInTheDocument();
    expect(screen.getByText("Edificio Central")).toBeInTheDocument();
    expect(screen.getByText("Stock actual").closest("div")).toHaveTextContent("23");
    expect(screen.getByText("Total entradas").closest("div")).toHaveTextContent("10");
    expect(screen.getByText("Total salidas").closest("div")).toHaveTextContent("10");
    expect(screen.getByText("Movimientos").closest("div")).toHaveTextContent("5");
    expect(screen.getByText("Ingreso: 10 litro")).toBeInTheDocument();
    expect(screen.getByText("Expirado: 1 litro")).toBeInTheDocument();
    expect(screen.getByText("+10 litro")).toBeInTheDocument();
    expect(screen.getByText("-4 litro")).toBeInTheDocument();
  });

  it("ejecuta la navegacion de volver a gestion de recursos", async () => {
    const user = userEvent.setup();
    mockApiSuccess({ recurso: recursoMaterial });

    renderHistorial();

    await screen.findByText("Alcohol 70%");
    await user.click(screen.getByRole("button", { name: /Volver/i }));

    expect(mockNavigate).toHaveBeenCalledWith("/gestion-recursos");
  });

  it("ejecuta el breadcrumb de inicio hacia la raiz", async () => {
    const user = userEvent.setup();
    mockApiSuccess({ recurso: recursoMaterial });

    renderHistorial();

    await screen.findByText("Alcohol 70%");
    await user.click(screen.getByText("Inicio"));

    expect(mockNavigate).toHaveBeenCalledWith("/");
  });

  it("descarga el pdf del historial", async () => {
    const user = userEvent.setup();
    mockApiSuccess({ recurso: recursoMaterial });

    renderHistorial();

    await screen.findByText("Alcohol 70%");
    await user.click(screen.getByRole("button", { name: /Descargar PDF/i }));

    // The filename may or may not include the resource id depending on implementation; accept the current format.
    expect(pdfMocks.saveMock).toHaveBeenCalledWith("historial-stock-alcohol-70.pdf");
    expect(pdfMocks.textMock).toHaveBeenCalledWith("Edificio Central", expect.any(Number), expect.any(Number));
    expect(pdfMocks.roundedRectMock).toHaveBeenCalled();
    expect(pdfMocks.setFillColorMock).toHaveBeenCalled();
  });

  it("divide el bloque de movimientos en varias paginas cuando es largo", async () => {
    const user = userEvent.setup();
    const movimientosLargos = Array.from({ length: 28 }, (_, index) => ({
      id: index + 1,
      recursoId: 1,
      cantidad: index % 2 === 0 ? 1 : 2,
      tipo: index % 5 === 0 ? "ingreso" : index % 5 === 1 ? "desecho" : index % 5 === 2 ? "en_uso" : index % 5 === 3 ? "rotura" : "expirado",
      fecha: `2026-05-${String((index % 28) + 1).padStart(2, "0")}T10:00:00.000Z`,
    }));

    mockApiSuccess({ recurso: recursoMaterial, movimientos: movimientosLargos as any, stockActual: 49 });

    renderHistorial();

    await screen.findByText("Alcohol 70%");
    await user.click(screen.getByRole("button", { name: /Descargar PDF/i }));

    expect(pdfMocks.addPageMock).toHaveBeenCalled();
  });

  it("restringe el acceso a equipos", async () => {
    mockApiSuccess({ recurso: recursoEquipo, movimientos: [], stockActual: null });

    renderHistorial("3");

    expect(await screen.findByText(/solo está disponible para materiales y reactivos/i)).toBeInTheDocument();
    expect(apiStock.getHistorial).not.toHaveBeenCalled();
  });

  it("muestra un mensaje para ids invalidos", async () => {
    renderHistorial("abc");

    expect(await screen.findByText(/identificador del recurso no es válido/i)).toBeInTheDocument();
    expect(apiRecursos.getById).not.toHaveBeenCalled();
    expect(apiStock.getHistorial).not.toHaveBeenCalled();
  });

  it("permite renderizar recursos reactivos", async () => {
    mockApiSuccess({ recurso: recursoReactivo, stockActual: 12 });

    renderHistorial("2");

    expect(await screen.findByText("Ácido clorhídrico")).toBeInTheDocument();
    expect(screen.getByText("12")).toBeInTheDocument();
  });
});
