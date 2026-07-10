import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ThemeProvider } from "@mui/material/styles";
import { EvaluacionPedido } from "../../pages/EvaluacionPedido";
import { useDisponibilidad } from "../../hooks/useDisponibilidad";
import { useEvaluacionPedido } from "../../hooks/useEvaluacionPedido";
import { SnackbarProvider } from "../../components/SnackbarGlobal";
import { theme } from "../../theme";
import type { ReactElement } from "react";

function renderWithProviders(ui: ReactElement) {
  return render(
    <SnackbarProvider>
      <ThemeProvider theme={theme}>
        {ui}
      </ThemeProvider>
    </SnackbarProvider>
  );
}

const mockNavigate = vi.fn();

vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual<typeof import("react-router-dom")>("react-router-dom");
  return {
    ...actual,
    useNavigate: () => mockNavigate,
    useParams: () => ({ id: "1" }),
  };
});

vi.mock("../../hooks/useDisponibilidad", () => ({
  useDisponibilidad: vi.fn(),
}));

vi.mock("../../hooks/useEvaluacionPedido", () => ({
  useEvaluacionPedido: vi.fn(),
}));

vi.mock("../../components/EvaluacionPedido/EvaluacionPedidoContenido", () => ({
  EvaluacionPedidoContenido: (props: {
    onAprobar: () => void;
    onRechazar: () => void;
    onConfirmarAccion: () => void;
    onGuardarLaboratorio: (laboratorio: string) => Promise<void> | void;
    onJustificacionChange: (value: string) => void;
    onCerrarDialogo: () => void;
    dialogAbierto: boolean;
    modalRestriccionAbierto: boolean;
    modalValidacionAbierto: boolean;
    errorSinJustificacion: boolean;
    mensajeRestriccion: string;
    erroresValidacion: string[];
    mensajeGuardado: string;
    laboratoriosFiltrados: Array<{ nombre: string }>;
    editable: boolean;
    snackbarEvaluacion: { open: boolean; message: string };
    puedeAprobar: boolean;
    hayConflictosCriticos: boolean;
    onPersonalMantenimientoChange: (event: any) => void;
    errorPersonalMantenimiento?: string | null;
    personalMantenimientoList?: any;
    personalMantenimientoSeleccionadoId?: number | "";
  }) => (
    <div>
      <button
        type="button"
        onClick={async () => {
          try {
            await Promise.resolve(props.onAprobar());
          } catch (e) {
            /* swallow - component should handle errors */
          }
        }}
      >aprobar</button>
      <button
        type="button"
        onClick={async () => {
          try {
            await Promise.resolve(props.onRechazar());
          } catch (e) {}
        }}
      >rechazar</button>
      <button
        type="button"
        onClick={async () => {
          try {
            await Promise.resolve(props.onConfirmarAccion());
          } catch (e) {}
        }}
      >confirmar</button>
      <button
        type="button"
        onClick={async () => {
          try {
            await Promise.resolve(props.onPersonalMantenimientoChange({ target: { value: 1 } } as any));
          } catch (e) {}
        }}
      >select-personal</button>
      <button
        type="button"
        onClick={async () => {
          try {
            await Promise.resolve(props.onGuardarLaboratorio("Lab A"));
          } catch (e) {}
        }}
      >guardar-laboratorio</button>
      <button
        type="button"
        onClick={async () => {
          try {
            await Promise.resolve(props.onJustificacionChange("Nueva justificacion"));
          } catch (e) {}
        }}
      >guardar-justificacion</button>
      <button
        type="button"
        onClick={async () => {
          try {
            await Promise.resolve(props.onCerrarDialogo());
          } catch (e) {}
        }}
      >cerrar-dialogo</button>
      <div data-testid="dialog-abierto">{String(props.dialogAbierto)}</div>
      <div data-testid="modal-restriccion">{String(props.modalRestriccionAbierto)}</div>
      <div data-testid="modal-validacion">{String(props.modalValidacionAbierto)}</div>
      <div data-testid="error-justificacion">{String(props.errorSinJustificacion)}</div>
      <div data-testid="mensaje-restriccion">{props.mensajeRestriccion}</div>
      <div data-testid="mensaje-guardado">{props.mensajeGuardado}</div>
      <div data-testid="errores-validacion">{props.erroresValidacion.join(" | ")}</div>
      <div data-testid="laboratorios-filtrados">{props.laboratoriosFiltrados.length}</div>
      <div data-testid="editable">{String(props.editable)}</div>
      <div data-testid="snackbar-open">{String(props.snackbarEvaluacion?.open ?? false)}</div>
      <div data-testid="snackbar-message">{props.snackbarEvaluacion?.message ?? ""}</div>
      <div data-testid="puede-aprobar">{String(props.puedeAprobar)}</div>
      <div data-testid="hay-conflictos">{String(props.hayConflictosCriticos)}</div>
    </div>
  ),
}));

function crearStateBase() {
  return {
    loading: false,
    saving: false,
    error: null,
    pedido: {
      id: 1,
      fecha: "2026-06-10",
      jornada: "Mañana",
      actividad: "Practica",
      cantidadAlumnos: 20,
      estado: "En Curso",
      docente: { id: 1, nombre: "Docente Test" },
      laboratorio: {
        id: 1,
        nombre: "Lab A",
        capacidad: 30,
        edificio: { id: 1, nombre: "Edificio Central", ubicacion: "P1" },
      },
      pedidoRecursos: [],
      justificacion: "Texto inicial",
    },
    laboratorios: [{ id: 1, nombre: "Lab A", capacidad: 30 }],
    laboratorio: "Lab A",
    justificacion: "Justificacion inicial",
    equiposEditados: [],
    materialesEditados: [],
    reactivosEditados: [],
    stockPorRecurso: {},
    hayCambiosSinGuardar: false,
    recursosAgrupados: null,
    equiposDisponiblesEdificio: [],
  };
}

function crearActionsBase() {
  return {
    guardarLaboratorio: vi.fn().mockResolvedValue({ "éxito": true, mensaje: "ok" }),
    guardarCantidad: vi.fn().mockResolvedValue({ "éxito": true, mensaje: "ok" }),
    eliminarRecurso: vi.fn().mockResolvedValue({ "éxito": true, mensaje: "ok" }),
    agregarRecurso: vi.fn().mockResolvedValue({ "éxito": true, mensaje: "ok" }),
    guardarJustificacion: vi.fn().mockResolvedValue(undefined),
    actualizarRecursos: vi.fn(),
    actualizarCantidadOriginal: vi.fn(),
    actualizarHayCambiosSinGuardar: vi.fn(),
    aceptarPedido: vi.fn().mockResolvedValue({ "éxito": true, mensaje: "Pedido aprobado exitosamente." }),
    rechazarPedido: vi.fn().mockResolvedValue({ "éxito": true, mensaje: "Pedido rechazado exitosamente." }),
  };
}

beforeEach(() => {
  mockNavigate.mockReset();

  vi.mocked(useDisponibilidad).mockReturnValue({
    laboratorio: { disponible: true, nombre: "Lab A", capacidadMaxima: 30, capacidadSuficiente: true },
    equipos: [],
    materiales: [],
    reactivos: [],
    esAprobable: true,
    erroresCriticos: [],
    advertencias: [],
  });

  vi.mocked(useEvaluacionPedido).mockReturnValue({
    state: crearStateBase(),
    actions: crearActionsBase(),
  });
});

afterEach(() => {
  vi.useRealTimers();
});

describe("EvaluacionPedido page", () => {
  it("muestra loader durante la carga", () => {
    vi.mocked(useEvaluacionPedido).mockReturnValue({
      state: {
        ...crearStateBase(),
        loading: true,
        pedido: null,
      },
      actions: crearActionsBase(),
    });

    renderWithProviders(<EvaluacionPedido />);

    expect(screen.getByRole("progressbar")).toBeInTheDocument();
  });

  it("muestra error cuando no se pudo cargar el pedido", () => {
    vi.mocked(useEvaluacionPedido).mockReturnValue({
      state: {
        ...crearStateBase(),
        pedido: null,
        error: "Fallo al cargar",
      },
      actions: crearActionsBase(),
    });

    renderWithProviders(<EvaluacionPedido />);

    expect(screen.getByText("Error al cargar el pedido")).toBeInTheDocument();
    expect(screen.getByText("Fallo al cargar")).toBeInTheDocument();
  });

  it("permite volver desde pantalla de error", async () => {
    const user = userEvent.setup();
    vi.mocked(useEvaluacionPedido).mockReturnValue({
      state: {
        ...crearStateBase(),
        pedido: null,
        error: "Fallo al cargar",
      },
      actions: crearActionsBase(),
    });

    renderWithProviders(<EvaluacionPedido />);

    await user.click(screen.getByRole("button", { name: "Volver" }));
    expect(mockNavigate).toHaveBeenCalledWith("/pedidos");
  });

  it("abre modal de restriccion si intenta aprobar fuera de En Curso", async () => {
    const user = userEvent.setup();
    vi.mocked(useEvaluacionPedido).mockReturnValue({
      state: {
        ...crearStateBase(),
        pedido: {
          ...crearStateBase().pedido,
          estado: "Pendiente",
        },
      },
      actions: crearActionsBase(),
    });

    renderWithProviders(<EvaluacionPedido />);

    await user.click(screen.getByRole("button", { name: "aprobar" }));

    expect(screen.getByTestId("modal-restriccion")).toHaveTextContent("true");
    expect(screen.getByTestId("mensaje-restriccion")).toHaveTextContent(
      "Solo los pedidos en estado \"En Curso\" pueden ser aprobados o rechazados"
    );
  });

  it("marca error si intenta rechazar sin justificacion", async () => {
    const user = userEvent.setup();
    vi.mocked(useEvaluacionPedido).mockReturnValue({
      state: {
        ...crearStateBase(),
        justificacion: "   ",
      },
      actions: crearActionsBase(),
    });

    renderWithProviders(<EvaluacionPedido />);

    await user.click(screen.getByRole("button", { name: "rechazar" }));

    expect(screen.getByTestId("error-justificacion")).toHaveTextContent("true");
    expect(screen.getByTestId("dialog-abierto")).toHaveTextContent("false");
  });

  it("muestra errores de validacion cuando aprobar devuelve conflictos", async () => {
    const user = userEvent.setup();
    const actions = crearActionsBase();
    actions.aceptarPedido.mockResolvedValue({
      "éxito": false,
      mensaje: "Error al aprobar el pedido.",
      conflictos: ["Laboratorio ocupado en ese horario."],
      recursosInsuficientes: [
        {
          recursoId: 2,
          nombre: "Microscopio",
          tipo: "equipo",
          solicitado: 3,
          disponible: 1,
        },
      ],
    });

    vi.mocked(useEvaluacionPedido).mockReturnValue({
      state: crearStateBase(),
      actions,
    });

    renderWithProviders(<EvaluacionPedido />);

    await user.click(screen.getByRole("button", { name: "aprobar" }));
    await user.click(screen.getByRole("button", { name: "select-personal" }));
    await user.click(screen.getByRole("button", { name: "select-personal" }));
    await user.click(screen.getByRole("button", { name: "confirmar" }));

    await waitFor(() => {
      expect(screen.getByTestId("modal-validacion")).toHaveTextContent("true");
    });

    expect(screen.getByTestId("errores-validacion")).toHaveTextContent("Laboratorio ocupado");
    expect(screen.getByTestId("errores-validacion")).toHaveTextContent("se solicitan 3");
    expect(mockNavigate).not.toHaveBeenCalled();
  });

  it("aprueba pedido y navega a listado", async () => {
    const user = userEvent.setup();

    const actions = crearActionsBase();
    actions.aceptarPedido.mockResolvedValue({
      "éxito": true,
      mensaje: "Pedido aprobado exitosamente.",
    });

    vi.mocked(useEvaluacionPedido).mockReturnValue({
      state: crearStateBase(),
      actions,
    });

    renderWithProviders(<EvaluacionPedido />);

    await user.click(screen.getByRole("button", { name: "aprobar" }));
    await user.click(screen.getByRole("button", { name: "select-personal" }));
    await user.click(screen.getByRole("button", { name: "confirmar" }));

    expect(await screen.findByText("Pedido aprobado exitosamente.")).toBeInTheDocument();

    await waitFor(
      () => {
        expect(mockNavigate).toHaveBeenCalledWith("/pedidos");
      },
      { timeout: 2500 }
    );
  });

  it("deshabilita aprobacion cuando hay conflictos criticos", () => {
    vi.mocked(useDisponibilidad).mockReturnValue({
      laboratorio: { disponible: true, nombre: "Lab A", capacidadMaxima: 30, capacidadSuficiente: true },
      equipos: [],
      materiales: [],
      reactivos: [],
      esAprobable: false,
      erroresCriticos: ["Conflicto de disponibilidad"],
      advertencias: [],
    });

    renderWithProviders(<EvaluacionPedido />);

    expect(screen.getByTestId("puede-aprobar")).toHaveTextContent("false");
    expect(screen.getByTestId("hay-conflictos")).toHaveTextContent("true");
  });

  it("guarda laboratorio y justificacion con feedback", async () => {
    const user = userEvent.setup();
    const actions = crearActionsBase();
    actions.guardarLaboratorio.mockResolvedValue({ "éxito": true, mensaje: "Laboratorio actualizado" });

    vi.mocked(useEvaluacionPedido).mockReturnValue({
      state: crearStateBase(),
      actions,
    });

    renderWithProviders(<EvaluacionPedido />);

    await user.click(screen.getByRole("button", { name: "guardar-laboratorio" }));
    await user.click(screen.getByRole("button", { name: "guardar-justificacion" }));

    await waitFor(() => {
      expect(screen.getByTestId("mensaje-guardado")).toHaveTextContent("Laboratorio actualizado");
    });
    expect(actions.guardarJustificacion).toHaveBeenCalledWith("Nueva justificacion");
  });

  it("muestra error generico si aprobar falla sin conflictos", async () => {
    const user = userEvent.setup();
    const actions = crearActionsBase();
    actions.aceptarPedido.mockResolvedValue({
      "éxito": false,
      mensaje: "Error de aprobacion",
      conflictos: [],
      recursosInsuficientes: [],
    });

    vi.mocked(useEvaluacionPedido).mockReturnValue({
      state: crearStateBase(),
      actions,
    });

    renderWithProviders(<EvaluacionPedido />);

    await user.click(screen.getByRole("button", { name: "aprobar" }));
    await user.click(screen.getByRole("button", { name: "select-personal" }));
    await user.click(screen.getByRole("button", { name: "confirmar" }));

    expect(await screen.findByText("Error de aprobacion")).toBeInTheDocument();
  });

  it("rechaza pedido y navega al listado", async () => {
    const user = userEvent.setup();
    const actions = crearActionsBase();
    actions.rechazarPedido.mockResolvedValue({ "éxito": true, mensaje: "Pedido rechazado exitosamente." });

    vi.mocked(useEvaluacionPedido).mockReturnValue({
      state: {
        ...crearStateBase(),
        justificacion: "Motivo valido",
      },
      actions,
    });

    renderWithProviders(<EvaluacionPedido />);

    await user.click(screen.getByRole("button", { name: "rechazar" }));
    await user.click(screen.getByRole("button", { name: "confirmar" }));

    expect(await screen.findByText("Pedido rechazado exitosamente.")).toBeInTheDocument();

    await waitFor(
      () => {
        expect(mockNavigate).toHaveBeenCalledWith("/pedidos");
      },
      { timeout: 2500 }
    );
  });

  it("muestra error cuando rechazar falla", async () => {
    const user = userEvent.setup();
    const actions = crearActionsBase();
    actions.rechazarPedido.mockResolvedValue({ "éxito": false, mensaje: "No se pudo rechazar" });

    vi.mocked(useEvaluacionPedido).mockReturnValue({
      state: {
        ...crearStateBase(),
        justificacion: "Motivo valido",
      },
      actions,
    });

    renderWithProviders(<EvaluacionPedido />);

    await user.click(screen.getByRole("button", { name: "rechazar" }));
    await user.click(screen.getByRole("button", { name: "confirmar" }));

    expect(await screen.findByText("No se pudo rechazar")).toBeInTheDocument();
  });

  it("captura excepcion en aprobacion y muestra mensaje", async () => {
    const user = userEvent.setup();
    const actions = crearActionsBase();
    actions.aceptarPedido.mockRejectedValue(new Error("Fallo inesperado"));

    vi.mocked(useEvaluacionPedido).mockReturnValue({
      state: crearStateBase(),
      actions,
    });

    renderWithProviders(<EvaluacionPedido />);

    await user.click(screen.getByRole("button", { name: "aprobar" }));
    await user.click(screen.getByRole("button", { name: "select-personal" }));
    await user.click(screen.getByRole("button", { name: "confirmar" }));

    expect(await screen.findByText("Fallo inesperado")).toBeInTheDocument();
  });

  it("filtra laboratorios por capacidad y marca editable segun estado", () => {
    vi.mocked(useEvaluacionPedido).mockReturnValue({
      state: {
        ...crearStateBase(),
        pedido: {
          ...crearStateBase().pedido,
          cantidadAlumnos: 25,
          estado: "Aceptado",
        },
        laboratorios: [
          { id: 1, nombre: "Lab Chico", capacidad: 20 },
          { id: 2, nombre: "Lab Grande", capacidad: 40 },
        ],
      },
      actions: crearActionsBase(),
    });

    renderWithProviders(<EvaluacionPedido />);

    expect(screen.getByTestId("laboratorios-filtrados")).toHaveTextContent("1");
    expect(screen.getByTestId("editable")).toHaveTextContent("false");
  });
});
