import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { MemoryRouter } from "react-router-dom";
import {
  HistorialStockLoading,
  HistorialStockError,
  HistorialStockInvalidId,
  HistorialStockRestricted,
  HistorialStockHeader,
  HistorialStockResumen,
  HistorialStockResumenTipos,
  HistorialStockFilterEdificio,
  HistorialStockPorEdificio,
  HistorialStockTabla,
} from "../../components/HistorialStock/HistorialStockView";
import type { Edificio, MovimientoStock, Recurso } from "../../types";

const mockNavigate = vi.fn();
vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual<typeof import("react-router-dom")>("react-router-dom");
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

const onVolver = vi.fn();

describe("HistorialStockLoading", () => {
  it("renderiza CircularProgress", () => {
    render(<HistorialStockLoading />);
    expect(screen.getByRole("progressbar")).toBeInTheDocument();
  });
});

describe("HistorialStockError", () => {
  it("muestra mensaje de error", () => {
    render(<HistorialStockError message="Error de prueba" onVolver={onVolver} />);
    expect(screen.getByText("Error de prueba")).toBeInTheDocument();
  });

  it("llama onVolver al hacer click", async () => {
    const user = userEvent.setup();
    render(<HistorialStockError message="Error" onVolver={onVolver} />);
    await user.click(screen.getByText("Volver a gestión de recursos"));
    expect(onVolver).toHaveBeenCalled();
  });
});

describe("HistorialStockInvalidId", () => {
  it("muestra advertencia", () => {
    render(<HistorialStockInvalidId />);
    expect(screen.getByText("El identificador del recurso no es válido.")).toBeInTheDocument();
  });
});

describe("HistorialStockRestricted", () => {
  it("muestra mensaje de restriccion", () => {
    render(<HistorialStockRestricted onVolver={onVolver} />);
    expect(screen.getByText(/El historial de stock solo está disponible/)).toBeInTheDocument();
  });

  it("llama onVolver al hacer click", async () => {
    const user = userEvent.setup();
    render(<HistorialStockRestricted onVolver={onVolver} />);
    await user.click(screen.getByText("Volver a gestión de recursos"));
    expect(onVolver).toHaveBeenCalled();
  });
});

describe("HistorialStockHeader", () => {
  const recurso: Recurso = { id: 1, nombre: "Pipetas", tipo: { id: 2, nombre: "material" }, unidad: "unidades", esReutilizable: true };

  it("muestra nombre del recurso", () => {
    render(
      <HistorialStockHeader
        recurso={recurso}
        edificios={["Edificio A"]}
        esMaterial={true}
        descargandoPdf={false}
        onVolver={onVolver}
        onDescargarPdf={vi.fn()}
      />
    );
    expect(screen.getByText("Pipetas")).toBeInTheDocument();
  });

  it("muestra subtitle con edificio", () => {
    render(
      <HistorialStockHeader
        recurso={recurso}
        edificios={["Edificio A", "Edificio B"]}
        esMaterial={true}
        descargandoPdf={false}
        onVolver={onVolver}
        onDescargarPdf={vi.fn()}
      />
    );
    expect(screen.getByText(/Material — Edificio A — Edificio B/)).toBeInTheDocument();
  });

  it("muestra subtitle sin edificio", () => {
    render(
      <HistorialStockHeader
        recurso={recurso}
        edificios={[]}
        esMaterial={true}
        descargandoPdf={false}
        onVolver={onVolver}
        onDescargarPdf={vi.fn()}
      />
    );
    expect(screen.getByText(/Material — Sin edificio/)).toBeInTheDocument();
  });

  it("muestra Reactivo con preparacion", () => {
    const reactivo: Recurso = { id: 2, nombre: "Acido", tipo: { id: 3, nombre: "reactivo" }, unidad: "ml", esReutilizable: false, requierePreparacion: true };
    render(
      <HistorialStockHeader
        recurso={reactivo}
        edificios={[]}
        esMaterial={false}
        descargandoPdf={false}
        onVolver={onVolver}
        onDescargarPdf={vi.fn()}
      />
    );
    expect(screen.getByText("Reactivo")).toBeInTheDocument();
  });

  it("muestra Sustancia basica", () => {
    const sb: Recurso = { id: 3, nombre: "Agua", tipo: { id: 4, nombre: "sustancia_basica" }, unidad: "l", esReutilizable: false };
    render(
      <HistorialStockHeader
        recurso={sb}
        edificios={[]}
        esMaterial={false}
        descargandoPdf={false}
        onVolver={onVolver}
        onDescargarPdf={vi.fn()}
      />
    );
    expect(screen.getByText(/Sustancia básica/)).toBeInTheDocument();
  });

  it("deshabilita boton PDF cuando descargando", () => {
    render(
      <HistorialStockHeader
        recurso={recurso}
        edificios={[]}
        esMaterial={true}
        descargandoPdf={true}
        onVolver={onVolver}
        onDescargarPdf={vi.fn()}
      />
    );
    expect(screen.getByText("Generando PDF...")).toBeInTheDocument();
  });
});

describe("HistorialStockResumen", () => {
  it("muestra las 4 cards con valores", () => {
    render(<HistorialStockResumen stockActual={50} totalEntradas={100} totalSalidas={30} totalMovimientos={15} unidad="unidades" />);
    expect(screen.getByText("50")).toBeInTheDocument();
    expect(screen.getByText("100")).toBeInTheDocument();
    expect(screen.getByText("30")).toBeInTheDocument();
    expect(screen.getByText("15")).toBeInTheDocument();
    expect(screen.getAllByText("unidades").length).toBeGreaterThanOrEqual(3);
  });

  it("muestra 0 cuando stockActual es null", () => {
    render(<HistorialStockResumen stockActual={null} totalEntradas={0} totalSalidas={0} totalMovimientos={0} unidad="uds" />);
    expect(screen.getAllByText("0").length).toBeGreaterThanOrEqual(3);
  });
});

describe("HistorialStockResumenTipos", () => {
  it("muestra ResumenTipos con datos", () => {
    render(<HistorialStockResumenTipos resumenPorTipo={{ ingreso: 5, en_uso: 3 }} unidad="uds" />);
    expect(screen.getByText("Resumen por tipo de movimiento")).toBeInTheDocument();
  });

  it("usa label personalizado", () => {
    render(<HistorialStockResumenTipos resumenPorTipo={{}} unidad="uds" label="Mis estadísticas" />);
    expect(screen.getByText("Mis estadísticas")).toBeInTheDocument();
  });
});

describe("HistorialStockFilterEdificio", () => {
  const edificios: Edificio[] = [
    { id: 1, nombre: "A", ubicacion: "U1" },
    { id: 2, nombre: "B", ubicacion: "U2" },
  ];

  it("no renderiza cuando hay 1 o menos edificios", () => {
    const { container } = render(<HistorialStockFilterEdificio edificioId={undefined} edificiosDisponibles={[{ id: 1, nombre: "A", ubicacion: "U1" }]} onChange={vi.fn()} />);
    expect(container.textContent).toBe("");
  });

  it("renderiza select con opciones", () => {
    render(<HistorialStockFilterEdificio edificioId={undefined} edificiosDisponibles={edificios} onChange={vi.fn()} />);
    expect(screen.getByText("Filtrar por:")).toBeInTheDocument();
    expect(screen.getByLabelText("Edificio")).toBeInTheDocument();
  });

  it("llama onChange con undefined cuando selecciona Todos", async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<HistorialStockFilterEdificio edificioId={1} edificiosDisponibles={edificios} onChange={onChange} />);
    await user.click(screen.getByLabelText("Edificio"));
    await user.click(screen.getByText("Todos los edificios"));
    expect(onChange).toHaveBeenCalledWith(undefined);
  });
});

describe("HistorialStockPorEdificio", () => {
  it("no renderiza cuando lista vacia", () => {
    const { container } = render(<HistorialStockPorEdificio perEdificioStats={[]} unidad="uds" />);
    expect(container.textContent).toBe("");
  });

  it("renderiza tabla con datos", () => {
    const stats = [{ edificioId: 1, nombre: "Edificio A", stockActual: 10, totalEntradas: 5, totalSalidas: 2, totalMovimientos: 7 }];
    render(<HistorialStockPorEdificio perEdificioStats={stats} unidad="uds" />);
    expect(screen.getByText("Desglose por edificio")).toBeInTheDocument();
    expect(screen.getByText("Edificio A")).toBeInTheDocument();
    expect(screen.getByText("10 uds")).toBeInTheDocument();
  });
});

describe("HistorialStockTabla", () => {
  it("muestra 'Sin movimientos registrados' cuando lista vacia", () => {
    render(
      <MemoryRouter>
        <HistorialStockTabla movimientos={[]} unidad="uds" edificioNombreMap={{}} />
      </MemoryRouter>
    );
    expect(screen.getAllByText("Sin movimientos registrados.").length).toBeGreaterThanOrEqual(1);
  });

  it("renderiza movimientos con datos", () => {
    const movimientos: MovimientoStock[] = [
      { id: 1, recursoId: 1, cantidad: 5, tipo: "ingreso", fecha: "2026-06-01", pedidoId: 10, edificioId: 1 },
      { id: 2, recursoId: 1, cantidad: 3, tipo: "en_uso", fecha: "2026-06-02", edificioId: undefined },
    ];
    render(
      <MemoryRouter>
        <HistorialStockTabla movimientos={movimientos as any[]} unidad="uds" edificioNombreMap={{ 1: "Edificio A" }} />
      </MemoryRouter>
    );
    expect(screen.getByText("#10")).toBeInTheDocument();
    expect(screen.getByText("Edificio A")).toBeInTheDocument();
  });

  it("funciona con ocultarEdificio true", () => {
    const movimientos: MovimientoStock[] = [
      { id: 1, recursoId: 1, cantidad: 5, tipo: "ingreso", fecha: "2026-06-01" },
    ];
    render(
      <MemoryRouter>
        <HistorialStockTabla movimientos={movimientos as any[]} unidad="uds" edificioNombreMap={{}} ocultarEdificio={true} />
      </MemoryRouter>
    );
    expect(document.body.textContent).toContain("Ingreso");
  });
});
