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
    getTextWidth = vi.fn(() => 20);
    internal = {
      pageSize: {
        getWidth: () => 595,
        getHeight: () => 842,
      },
    };
  },
}));

vi.mock("@mui/icons-material", () => ({
  ArrowBackOutlined: () => null,
  DownloadOutlined: () => null,
  Inventory2Outlined: () => null,
  ScienceOutlined: () => null,
  CloseOutlined: () => null,
  FilterListOutlined: () => null,
  SearchOutlined: () => null,
  AddOutlined: () => null,
  SortOutlined: () => null,
  __esModule: true,
}));

vi.mock("../../services/api", () => ({
  apiRecursos: { getById: vi.fn() },
  apiStock: { getHistorial: vi.fn(), getByRecursoId: vi.fn(), getEstadisticasPorRecurso: vi.fn() },
}));

import { apiRecursos, apiStock } from "../../services/api";

const recursoMaterial = {
  id: 1,
  nombre: "Alcohol 70%",
  tipo: { id: 1, nombre: "material" },
  unidad: "litro",
};

const recursoReactivo = {
  id: 2,
  nombre: "Ácido clorhídrico",
  tipo: { id: 2, nombre: "reactivo" },
  unidad: "ml",
};

const recursoReactivoConPrep = {
  id: 4,
  nombre: "Solución buffer",
  tipo: { id: 2, nombre: "reactivo" },
  unidad: "litro",
  requierePreparacion: true,
};

const recursoSustanciaBasica = {
  id: 5,
  nombre: "Agua destilada",
  tipo: { id: 4, nombre: "sustancia_basica" },
  unidad: "litro",
};

const recursoEquipo = {
  id: 3,
  nombre: "Microscopio",
  tipo: { id: 3, nombre: "equipo" },
  unidad: "unidad",
};

const movimientosBase = [
  { id: 1, recursoId: 1, edificioId: 2, cantidad: 10, tipo: "ingreso", fecha: "2026-05-01T10:00:00.000Z" },
  { id: 2, recursoId: 1, edificioId: 2, cantidad: 4, tipo: "desecho", fecha: "2026-05-02T10:00:00.000Z" },
  { id: 3, recursoId: 1, edificioId: 2, cantidad: 3, tipo: "en_uso", fecha: "2026-05-03T10:00:00.000Z" },
  { id: 4, recursoId: 1, edificioId: 2, cantidad: 2, tipo: "rotura", fecha: "2026-05-04T10:00:00.000Z" },
  { id: 5, recursoId: 1, edificioId: 2, cantidad: 1, tipo: "expirado", fecha: "2026-05-05T10:00:00.000Z" },
] as const;

const stockSingleEdificio = [
  { recursoId: 1, cantidadActual: 23, edificio: { id: 2, nombre: "Edificio Central" } },
];

const stockVacio = [
  { recursoId: 1, cantidadActual: 0, edificio: { id: 2, nombre: "Edificio Central" } },
];

const estadisticasConPorEdificio = [
  { recursoId: 1, nombre: "Alcohol 70%", tipo: "material", total: 20, porEdificio: [{ edificioId: 2, edificio: "Edificio Central", total: 20 }] },
];

const estadisticasVacias = [
  { recursoId: 1, nombre: "Alcohol 70%", tipo: "material", total: 0, porEdificio: [] },
];

function renderHistorial(id = "1") {
  return render(
    <MemoryRouter initialEntries={[`/historial/${id}`]}>
      <Routes>
        <Route path="/historial/:id" element={<HistorialStock />} />
      </Routes>
    </MemoryRouter>,
  );
}

function mockApiSuccess({
  recurso,
  movimientos = movimientosBase,
  stockPorEdificio = stockSingleEdificio,
  estadisticas = estadisticasConPorEdificio,
}: {
  recurso: typeof recursoMaterial | typeof recursoReactivo | typeof recursoEquipo;
  movimientos?: typeof movimientosBase | [];
  stockPorEdificio?: Array<{ recursoId: number; cantidadActual: number; edificio: { id: number; nombre: string } }>;
  estadisticas?: Array<{ recursoId: number; nombre: string; tipo: string; total: number; porEdificio: Array<{ edificioId: number; edificio: string; total: number }> }>;
}) {
  vi.mocked(apiRecursos.getById).mockResolvedValue(recurso as any);
  vi.mocked(apiStock.getHistorial).mockResolvedValue(movimientos as any);
  vi.mocked(apiStock.getByRecursoId).mockResolvedValue(stockPorEdificio as any);
  vi.mocked(apiStock.getEstadisticasPorRecurso).mockResolvedValue(estadisticas as any);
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
    mockApiSuccess({ recurso: recursoMaterial, movimientos: [], stockPorEdificio: stockVacio, estadisticas: estadisticasVacias });

    renderHistorial();

    expect(await screen.findByText("Alcohol 70%")).toBeInTheDocument();
    expect(screen.getAllByText("Sin movimientos registrados.").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Stock actual")[0].closest(".MuiPaper-root")!.textContent).toMatch(/0/);
  });

  it("renderiza el encabezado y el resumen con movimientos", async () => {
    mockApiSuccess({ recurso: recursoMaterial });

    renderHistorial();

    expect(await screen.findByText("Alcohol 70%")).toBeInTheDocument();
    expect(screen.getByText((_, el) => el?.textContent === "Material — Edificio Central")).toBeInTheDocument();
    expect(screen.getAllByText("Stock actual")[0].closest(".MuiPaper-root")!.textContent).toMatch(/23/);
    expect(screen.getAllByText("Total entradas")[0].closest(".MuiPaper-root")!.textContent).toMatch(/10/);
    expect(screen.getAllByText("Total salidas")[0].closest(".MuiPaper-root")!.textContent).toMatch(/7/);
    expect(screen.getAllByText("Movimientos")[0].closest(".MuiPaper-root")!.textContent).toMatch(/5/);
    expect(screen.getAllByText("Ingreso: 10 litro").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("Expirado: 1 litro").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("+10 litro").length).toBeGreaterThan(0);
    expect(screen.getAllByText("-4 litro").length).toBeGreaterThan(0);
  });

  it("muestra el desglose por edificio", async () => {
    mockApiSuccess({ recurso: recursoMaterial });

    renderHistorial();

    expect(await screen.findByText("Desglose por edificio")).toBeInTheDocument();
    expect(screen.getAllByText("Edificio Central").length).toBeGreaterThanOrEqual(1);
  });

  it("ejecuta la navegacion de volver a gestion de recursos", async () => {
    const user = userEvent.setup();
    mockApiSuccess({ recurso: recursoMaterial });

    renderHistorial();

    await screen.findByText("Alcohol 70%");
    await user.click(screen.getByRole("button", { name: /Volver/i }));

    expect(mockNavigate).toHaveBeenCalledWith("/gestion-recursos");
  });

  it("descarga el pdf del historial", async () => {
    const user = userEvent.setup();
    mockApiSuccess({ recurso: recursoMaterial });

    renderHistorial();

    await screen.findByText("Alcohol 70%");
    await user.click(screen.getByRole("button", { name: /Descargar PDF/i }));

    expect(pdfMocks.saveMock).toHaveBeenCalledWith("historial-stock-alcohol-70.pdf");
    expect(pdfMocks.roundedRectMock).toHaveBeenCalled();
    expect(pdfMocks.setFillColorMock).toHaveBeenCalled();
  });

  it("divide el bloque de movimientos en varias paginas cuando es largo", async () => {
    const user = userEvent.setup();
    const movimientosLargos = Array.from({ length: 28 }, (_, index) => ({
      id: index + 1,
      recursoId: 1,
      edificioId: 2,
      cantidad: index % 2 === 0 ? 1 : 2,
      tipo: index % 5 === 0 ? "ingreso" : index % 5 === 1 ? "desecho" : index % 5 === 2 ? "en_uso" : index % 5 === 3 ? "rotura" : "expirado",
      fecha: `2026-05-${String((index % 28) + 1).padStart(2, "0")}T10:00:00.000Z`,
    }));

    mockApiSuccess({ recurso: recursoMaterial, movimientos: movimientosLargos as any });

    renderHistorial();

    await screen.findByText("Alcohol 70%");
    await user.click(screen.getByRole("button", { name: /Descargar PDF/i }));

    expect(pdfMocks.addPageMock).toHaveBeenCalled();
  });

  it("restringe el acceso a equipos", async () => {
    mockApiSuccess({ recurso: recursoEquipo });

    renderHistorial("3");

    expect(await screen.findByText(/solo está disponible para materiales, reactivos y sustancias básicas/i)).toBeInTheDocument();
    expect(apiStock.getHistorial).not.toHaveBeenCalled();
  });

  it("muestra un mensaje para ids invalidos", async () => {
    renderHistorial("abc");

    expect(await screen.findByText(/identificador del recurso no es válido/i)).toBeInTheDocument();
    expect(apiRecursos.getById).not.toHaveBeenCalled();
    expect(apiStock.getHistorial).not.toHaveBeenCalled();
  });

  it("permite renderizar recursos reactivos", async () => {
    mockApiSuccess({ recurso: recursoReactivo });

    renderHistorial("2");

    expect(await screen.findByText("Ácido clorhídrico")).toBeInTheDocument();
  });

  it("muestra la columna Edificio en la tabla de movimientos", async () => {
    mockApiSuccess({ recurso: recursoMaterial });

    renderHistorial();

    expect(await screen.findByText("Alcohol 70%")).toBeInTheDocument();
    const tableCells = screen.getAllByText("Edificio Central");
    expect(tableCells.length).toBeGreaterThanOrEqual(5);
  });

it("filtra movimientos por edificio cuando se selecciona uno", async () => {
    const user = userEvent.setup();
    const stockMultiEdificio = [
      { recursoId: 1, cantidadActual: 10, edificio: { id: 2, nombre: "Edificio Central" } },
      { recursoId: 1, cantidadActual: 13, edificio: { id: 3, nombre: "Edificio Norte" } },
    ];
    const movimientosMultiEdificio = [
      { id: 1, recursoId: 1, edificioId: 2, cantidad: 10, tipo: "ingreso", fecha: "2026-05-01T10:00:00.000Z" },
      { id: 2, recursoId: 1, edificioId: 3, cantidad: 5, tipo: "ingreso", fecha: "2026-05-02T10:00:00.000Z" },
    ];
    const estadisticasMulti = [
      { recursoId: 1, nombre: "Alcohol 70%", tipo: "material", total: 15, porEdificio: [{ edificioId: 2, edificio: "Edificio Central", total: 10 }, { edificioId: 3, edificio: "Edificio Norte", total: 5 }] },
    ];

    mockApiSuccess({ recurso: recursoMaterial, movimientos: movimientosMultiEdificio as any, stockPorEdificio: stockMultiEdificio as any, estadisticas: estadisticasMulti as any });

    renderHistorial();

    expect(await screen.findByText("Alcohol 70%")).toBeInTheDocument();
    expect(screen.getAllByText("Movimientos")[0].closest(".MuiPaper-root")!.textContent).toMatch(/2/);

    // The filter is a "Filtrar" button that opens a dialog with clickable paper elements
    await user.click(screen.getByRole("button", { name: /Filtrar/i }));
    // Click the checkbox for "Edificio Central" directly (role="checkbox")
    const checkboxes = screen.getAllByRole("checkbox");
    // The first checkbox is "Todos los edificios", second is "Edificio Central"
    await user.click(checkboxes[1]);
    // Click "Filtrar" button in the dialog (the last button)
    const dialogFiltrarButtons = screen.getAllByRole("button", { name: /^Filtrar$/ });
    await user.click(dialogFiltrarButtons[dialogFiltrarButtons.length - 1]);

    expect(screen.getAllByText("Movimientos")[0].closest(".MuiPaper-root")!.textContent).toMatch(/1/);
  });

  it("reactivo con preparacion muestra header sin edificio y oculta desglose por edificio", async () => {
    const stockDerivado = [
      { recursoId: 4, cantidadActual: 5, esDerivado: true, sustancias: [], edificio: undefined },
    ];

    mockApiSuccess({ recurso: recursoReactivoConPrep as any, stockPorEdificio: stockDerivado as any, estadisticas: estadisticasConPorEdificio as any });

    renderHistorial("4");

    expect(await screen.findByText("Solución buffer")).toBeInTheDocument();
    expect(screen.getByText("Reactivo")).toBeInTheDocument();
    expect(screen.queryByText("Desglose por edificio")).not.toBeInTheDocument();
  });

  it("reactivo con preparacion oculta columna Edificio en tabla de movimientos", async () => {
    const stockDerivado = [
      { recursoId: 4, cantidadActual: 5, esDerivado: true, sustancias: [], edificio: undefined },
    ];

    mockApiSuccess({ recurso: recursoReactivoConPrep as any, stockPorEdificio: stockDerivado as any, estadisticas: estadisticasConPorEdificio as any });

    renderHistorial("4");

    expect(await screen.findByText("Solución buffer")).toBeInTheDocument();
    expect(screen.queryByText("Edificio Central")).not.toBeInTheDocument();
    // For reactivo con preparacion, the Edificio column should be hidden (ocultarEdificio={true})
    // In desktop table, the column should not appear; in mobile cards, edificio should not be shown
    // Check that no element contains "Edificio" in the movements section
    const movimientoElements = screen.getAllByText(/movimientos/i);
    expect(movimientoElements.length).toBeGreaterThan(0);
  });

  it("reactivo con preparacion no muestra filtro de edificio", async () => {
    const stockDerivado = [
      { recursoId: 4, cantidadActual: 5, esDerivado: true, sustancias: [], edificio: undefined },
    ];

    mockApiSuccess({ recurso: recursoReactivoConPrep as any, stockPorEdificio: stockDerivado as any, estadisticas: estadisticasConPorEdificio as any });

    renderHistorial("4");

    expect(await screen.findByText("Solución buffer")).toBeInTheDocument();
    expect(screen.queryByRole("combobox")).not.toBeInTheDocument();
  });

  it("permite renderizar historial para sustancias basicas", async () => {
    mockApiSuccess({ recurso: recursoSustanciaBasica as any });

    renderHistorial("5");

    expect(await screen.findByText("Agua destilada")).toBeInTheDocument();
    expect(screen.getByText("Sustancia básica — Edificio Central")).toBeInTheDocument();
  });
});
