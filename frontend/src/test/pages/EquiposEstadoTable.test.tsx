import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import { describe, expect, it, vi } from "vitest";
import { EquiposEstadoTable } from "../../components/PostClase/EquiposEstadoTable";

const testTheme = createTheme({
  palette: {
    equipos: { main: "#5c8bc9", light: "#a3c4e6", dark: "#3d6ba8", contrastText: "#fff" },
  },
});

function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeProvider theme={testTheme}>{ui}</ThemeProvider>);
}

vi.mock("@mui/icons-material", () => ({
  Build: () => null,
  CheckCircle: () => null,
  Delete: () => null,
  Edit: () => null,
  PrecisionManufacturingOutlined: () => null,
  ReportProblemOutlined: () => null,
  Undo: () => null,
  Warning: () => null,
}));

const instanciaDisponible = { id: 1, recurso_id: 10, estado: "disponible" as const };
const instanciaMantenimiento = { id: 2, recurso_id: 10, estado: "mantenimiento" as const };

const historialMock = {
  id: 5,
  equipoId: 2,
  pedidoId: 12,
  estadoNuevo: "mantenimiento",
  comentario: "test",
  createdAt: "2026-06-01T10:00:00Z",
  updatedAt: "2026-06-01T10:00:00Z",
};

const reportesMap = new Map([[2, historialMock]]);
const getNombreTipo = (rid: number) => (rid === 10 ? "Microscopio" : "Otro");

describe("EquiposEstadoTable", () => {
  it("muestra 'Este pedido no tiene equipos' cuando equiposPedido está vacío", () => {
    renderWithTheme(
      <EquiposEstadoTable
        equiposPedido={[]}
        instancias={[instanciaDisponible]}
        historialEquipos={[]}
        reportesEquiposMap={new Map()}
        completadosEquiposMap={new Map()}
        getNombreTipo={getNombreTipo}
        onReportar={vi.fn()}
      />
    );
    expect(screen.getByText("Este pedido no tiene equipos.")).toBeInTheDocument();
  });

  it("muestra 'No se encontraron instancias' cuando instancias está vacío", () => {
    renderWithTheme(
      <EquiposEstadoTable
        equiposPedido={[{ recurso: { id: 10, nombre: "Microscopio" } }] as any[]}
        instancias={[]}
        historialEquipos={[]}
        reportesEquiposMap={new Map()}
        completadosEquiposMap={new Map()}
        getNombreTipo={getNombreTipo}
        onReportar={vi.fn()}
      />
    );
    expect(screen.getByText("No se encontraron instancias de equipo asociadas.")).toBeInTheDocument();
  });

  it("muestra 'Reportar' para instancia sin historial", () => {
    renderWithTheme(
      <EquiposEstadoTable
        equiposPedido={[{ recurso: { id: 10, nombre: "Microscopio" } }] as any[]}
        instancias={[instanciaDisponible]}
        historialEquipos={[]}
        reportesEquiposMap={new Map()}
        completadosEquiposMap={new Map()}
        getNombreTipo={getNombreTipo}
        onReportar={vi.fn()}
      />
    );
    const reportarBtn = screen.getByRole("button", { name: /Reportar/i });
    expect(reportarBtn).toBeInTheDocument();
  });

  it("muestra 'Reportado' para instancia con reporte", () => {
    renderWithTheme(
      <EquiposEstadoTable
        equiposPedido={[{ recurso: { id: 10, nombre: "Microscopio" } }] as any[]}
        instancias={[instanciaMantenimiento]}
        historialEquipos={[historialMock]}
        reportesEquiposMap={reportesMap}
        completadosEquiposMap={new Map()}
        getNombreTipo={getNombreTipo}
        onReportar={vi.fn()}
      />
    );
    expect(screen.getByText("Reportado")).toBeInTheDocument();
    const mantBtns = screen.getAllByText("Mantenimiento");
    expect(mantBtns.length).toBe(2);
  });

  it("llama a onReportar con la instancia al hacer clic en Reportar", async () => {
    const user = userEvent.setup();
    const onReportar = vi.fn();
    renderWithTheme(
      <EquiposEstadoTable
        equiposPedido={[{ recurso: { id: 10, nombre: "Microscopio" } }] as any[]}
        instancias={[instanciaDisponible]}
        historialEquipos={[]}
        reportesEquiposMap={new Map()}
        completadosEquiposMap={new Map()}
        getNombreTipo={getNombreTipo}
        onReportar={onReportar}
      />
    );
    await user.click(screen.getByRole("button", { name: /Reportar/i }));
    expect(onReportar).toHaveBeenCalledWith(instanciaDisponible);
  });

  it("muestra 'Completado' en lugar de 'Mantenimiento' cuando existe completado", () => {
    const completadosMap = new Map([[1, { ...historialMock, id: 99, estadoNuevo: "disponible", equipoId: 1 }]]);
    renderWithTheme(
      <EquiposEstadoTable
        equiposPedido={[{ recurso: { id: 10, nombre: "Microscopio" } }] as any[]}
        instancias={[instanciaDisponible]}
        historialEquipos={[{ ...historialMock, id: 99, estadoNuevo: "disponible", equipoId: 1 }]}
        reportesEquiposMap={new Map()}
        completadosEquiposMap={completadosMap}
        getNombreTipo={getNombreTipo}
        onReportar={vi.fn()}
      />
    );
    expect(screen.getByText("Completado")).toBeInTheDocument();
    expect(screen.getByText("Disponible")).toBeInTheDocument();
  });

  it("llama a onReportar con la instancia al hacer clic en Reportado", async () => {
    const user = userEvent.setup();
    const onReportar = vi.fn();
    renderWithTheme(
      <EquiposEstadoTable
        equiposPedido={[{ recurso: { id: 10, nombre: "Microscopio" } }] as any[]}
        instancias={[instanciaMantenimiento]}
        historialEquipos={[historialMock]}
        reportesEquiposMap={reportesMap}
        completadosEquiposMap={new Map()}
        getNombreTipo={getNombreTipo}
        onReportar={onReportar}
      />
    );
    await user.click(screen.getByText("Reportado"));
    expect(onReportar).toHaveBeenCalledWith(instanciaMantenimiento);
  });
});
