import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, beforeEach, vi } from "vitest";
import { GestionRecursos } from "../../pages/GestionRecursos";
import { useGestionRecursos } from "../../hooks/useGestionRecursos";

const mockNavigate = vi.fn();

vi.mock("@mui/icons-material", () => ({
  ApartmentOutlined: () => null,
  BiotechOutlined: () => null,
  Inventory2Outlined: () => null,
  MeetingRoomOutlined: () => null,
  PrecisionManufacturingOutlined: () => null,
  ScienceOutlined: () => null,
}));

vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual<typeof import("react-router-dom")>("react-router-dom");
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

vi.mock("../../hooks/useGestionRecursos", () => ({
  useGestionRecursos: vi.fn(),
}));

vi.mock("../../components/GestionRecursos", () => ({
  RecursosTabla: (props: {
    tipoId: "material" | "reactivo";
    recursos: Array<{ id: number }>;
    onCrear: (data: any) => void;
    onEditar: (id: number, data: any) => void;
    onEliminar: (id: number) => void;
    onStock: (id: number, op: "sumar" | "restar", cantidad: number) => void;
    onHistorial?: (id: number) => void;
  }) => (
    <div data-testid={`recursos-tabla-${props.tipoId}`}>
      <div data-testid={`recursos-count-${props.tipoId}`}>{props.recursos.length}</div>
      <button type="button" onClick={() => props.onCrear({ nombre: "Nuevo" })}>crear-recurso</button>
      <button type="button" onClick={() => props.onEditar(1, { nombre: "Editado" })}>editar-recurso</button>
      <button type="button" onClick={() => props.onEliminar(1)}>eliminar-recurso</button>
      <button type="button" onClick={() => props.onStock(1, "sumar", 2)}>stock-recurso</button>
      <button type="button" onClick={() => props.onHistorial?.(1)}>historial-recurso</button>
    </div>
  ),
  EquiposTabla: (props: {
    equiposDetallados: Array<{ id: number }>;
    onCrear: (data: any) => void;
    onEditar: (id: number, data: any) => void;
    onEliminar: (id: number) => void;
  }) => (
    <div data-testid="equipos-tabla">
      <div data-testid="equipos-count">{props.equiposDetallados.length}</div>
      <button type="button" onClick={() => props.onCrear({ estado: "disponible" })}>crear-equipo</button>
      <button type="button" onClick={() => props.onEditar(7, { estado: "mantenimiento" })}>editar-equipo</button>
      <button type="button" onClick={() => props.onEliminar(7)}>eliminar-equipo</button>
    </div>
  ),
  LaboratoriosTabla: (props: {
    laboratorios: Array<{ id: number }>;
    onCrear: (data: any) => void;
    onEditar: (id: number, data: any) => void;
    onEliminar: (id: number) => void;
  }) => (
    <div data-testid="laboratorios-tabla">
      <div data-testid="laboratorios-count">{props.laboratorios.length}</div>
      <button type="button" onClick={() => props.onCrear({ nombre: "Lab X" })}>crear-laboratorio</button>
      <button type="button" onClick={() => props.onEditar(3, { nombre: "Lab Y" })}>editar-laboratorio</button>
      <button type="button" onClick={() => props.onEliminar(3)}>eliminar-laboratorio</button>
    </div>
  ),
  EdificiosTabla: (props: {
    edificios: Array<{ id: number }>;
    onCrear: (data: any) => void;
    onEditar: (id: number, data: any) => void;
    onEliminar: (id: number) => void;
  }) => (
    <div data-testid="edificios-tabla">
      <div data-testid="edificios-count">{props.edificios.length}</div>
      <button type="button" onClick={() => props.onCrear({ nombre: "Ed A" })}>crear-edificio</button>
      <button type="button" onClick={() => props.onEditar(5, { nombre: "Ed B" })}>editar-edificio</button>
      <button type="button" onClick={() => props.onEliminar(5)}>eliminar-edificio</button>
    </div>
  ),
  HistorialEquipoDialog: () => <div data-testid="historial-equipo-dialog" />,
}));

function crearHookBase() {
  return {
    loading: false,
    inicializar: vi.fn().mockResolvedValue(undefined),
    recursos: [
      { id: 1, nombre: "Alcohol", tipo_nombre: "material" },
      { id: 2, nombre: "Reactivo A", tipo_nombre: "reactivo" },
      { id: 3, nombre: "Reactivo B", tipo_nombre: "reactivo" },
    ],
    stock: [{ recurso_id: 1, cantidad_actual: 10 }],
    equiposDetallados: [{ id: 7 }],
    laboratorios: [{ id: 3, nombre: "Lab A", capacidad: 30, edificio_id: 1 }],
    edificios: [{ id: 5, nombre: "Edificio Central", ubicacion: "PB" }],
    crearRecurso: vi.fn(),
    editarRecurso: vi.fn(),
    eliminarRecurso: vi.fn(),
    actualizarStock: vi.fn(),
    crearEquipo: vi.fn(),
    editarEquipo: vi.fn(),
    eliminarEquipo: vi.fn(),
    crearEquipoConNuevoRecurso: vi.fn(),
    crearLaboratorio: vi.fn(),
    editarLaboratorio: vi.fn(),
    eliminarLaboratorio: vi.fn(),
    crearEdificio: vi.fn(),
    editarEdificio: vi.fn(),
    eliminarEdificio: vi.fn(),
  };
}

describe("GestionRecursos page", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockNavigate.mockReset();
    vi.mocked(useGestionRecursos).mockReturnValue(crearHookBase() as any);
  });

  it("muestra loader cuando loading es true", () => {
    vi.mocked(useGestionRecursos).mockReturnValue({
      ...crearHookBase(),
      loading: true,
    } as any);

    render(<GestionRecursos />);

    expect(screen.getByRole("progressbar")).toBeInTheDocument();
  });

  it("inicializa datos al montar", () => {
    const hook = crearHookBase();
    vi.mocked(useGestionRecursos).mockReturnValue(hook as any);

    render(<GestionRecursos />);

    expect(hook.inicializar).toHaveBeenCalledTimes(1);
  });

  it("renderiza tab inicial de materiales y muestra conteos", () => {
    render(<GestionRecursos />);

    expect(screen.getByTestId("recursos-tabla-material")).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /Materiales/i })).toHaveTextContent("1");
    expect(screen.getByRole("tab", { name: /Reactivos/i })).toHaveTextContent("2");
    expect(screen.getByRole("tab", { name: /Equipos/i })).toHaveTextContent("1");
    expect(screen.getByRole("tab", { name: /Laboratorios/i })).toHaveTextContent("1");
    expect(screen.getByRole("tab", { name: /Edificios/i })).toHaveTextContent("1");
  });

  it("navega al presionar breadcrumb de inicio", async () => {
    const user = userEvent.setup();
    render(<GestionRecursos />);

    await user.click(screen.getByText("Inicio"));

    expect(mockNavigate).toHaveBeenCalledWith("/");
  });

  it("ejecuta acciones de recursos en tab materiales", async () => {
    const user = userEvent.setup();
    const hook = crearHookBase();
    vi.mocked(useGestionRecursos).mockReturnValue(hook as any);

    render(<GestionRecursos />);

    await user.click(screen.getByRole("button", { name: "crear-recurso" }));
    await user.click(screen.getByRole("button", { name: "editar-recurso" }));
    await user.click(screen.getByRole("button", { name: "eliminar-recurso" }));
    await user.click(screen.getByRole("button", { name: "stock-recurso" }));

    expect(hook.crearRecurso).toHaveBeenCalledWith({ nombre: "Nuevo" });
    expect(hook.editarRecurso).toHaveBeenCalledWith(1, { nombre: "Editado" });
    expect(hook.eliminarRecurso).toHaveBeenCalledWith(1);
    expect(hook.actualizarStock).toHaveBeenCalledWith(1, "sumar", 2);
  });

  it("navega al historial desde recursos materiales", async () => {
    const user = userEvent.setup();

    render(<GestionRecursos />);

    await user.click(screen.getByRole("button", { name: "historial-recurso" }));

    expect(mockNavigate).toHaveBeenCalledWith("/historial/1");
  });

  it("permite cambiar a reactivos y renderiza la tabla correcta", async () => {
    const user = userEvent.setup();
    render(<GestionRecursos />);

    await user.click(screen.getByRole("tab", { name: /Reactivos/i }));

    expect(screen.getByTestId("recursos-tabla-reactivo")).toBeInTheDocument();
  });

  it("ejecuta acciones de equipos, laboratorios y edificios en sus tabs", async () => {
    const user = userEvent.setup();
    const hook = crearHookBase();
    vi.mocked(useGestionRecursos).mockReturnValue(hook as any);

    render(<GestionRecursos />);

    await user.click(screen.getByRole("tab", { name: /Equipos/i }));
    await user.click(screen.getByRole("button", { name: "crear-equipo" }));
    await user.click(screen.getByRole("button", { name: "editar-equipo" }));
    await user.click(screen.getByRole("button", { name: "eliminar-equipo" }));

    await user.click(screen.getByRole("tab", { name: /Laboratorios/i }));
    await user.click(screen.getByRole("button", { name: "crear-laboratorio" }));
    await user.click(screen.getByRole("button", { name: "editar-laboratorio" }));
    await user.click(screen.getByRole("button", { name: "eliminar-laboratorio" }));

    await user.click(screen.getByRole("tab", { name: /Edificios/i }));
    await user.click(screen.getByRole("button", { name: "crear-edificio" }));
    await user.click(screen.getByRole("button", { name: "editar-edificio" }));
    await user.click(screen.getByRole("button", { name: "eliminar-edificio" }));

    expect(hook.crearEquipo).toHaveBeenCalledWith({ estado: "disponible" });
    expect(hook.editarEquipo).toHaveBeenCalledWith(7, { estado: "mantenimiento" });
    expect(hook.eliminarEquipo).toHaveBeenCalledWith(7);

    expect(hook.crearLaboratorio).toHaveBeenCalledWith({ nombre: "Lab X" });
    expect(hook.editarLaboratorio).toHaveBeenCalledWith(3, { nombre: "Lab Y" });
    expect(hook.eliminarLaboratorio).toHaveBeenCalledWith(3);

    expect(hook.crearEdificio).toHaveBeenCalledWith({ nombre: "Ed A" });
    expect(hook.editarEdificio).toHaveBeenCalledWith(5, { nombre: "Ed B" });
    expect(hook.eliminarEdificio).toHaveBeenCalledWith(5);
  });
});
