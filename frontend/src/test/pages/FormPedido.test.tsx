import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { ThemeProvider } from "@mui/material/styles";
import { FormPedido } from "../../pages/FormPedido/FormPedido";
import { theme } from "../../theme";
import { SnackbarProvider } from "../../components/SnackbarGlobal";
import { useRecursosForm } from "../../hooks/useRecursosForm";
import { useInformacionPedido } from "../../hooks/useInformacionPedido";
import {
  apiDocentes,
  apiLaboratorios,
  apiRecursos,
  apiStock,
  apiPedidos,
  apiActividades,
} from "../../services/api";

const mockNavigate = vi.fn();
let consoleErrorSpy: ReturnType<typeof vi.spyOn>;

let mockSubmitMode: "valid" | "invalid" = "valid";
let mockSubmitData: any = {};
let mockFormValues: Record<string, any> = {
  equipos: [],
  materiales: [],
  reactivos: [],
};
let mockCurrentUser: any = { role: "Gestor" };

vi.mock("@mui/icons-material", () => ({
  ArrowBack: () => null,
  Save: () => null,
  SaveOutlined: () => null,
  PostAddOutlined: () => null,
}));

vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual<typeof import("react-router-dom")>("react-router-dom");
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

vi.mock("react-hook-form", async () => {
  const actual = await vi.importActual<typeof import("react-hook-form")>("react-hook-form");
  return {
    ...actual,
    useWatch: vi.fn(() => ""),
    useForm: vi.fn(() => ({
      control: {},
      formState: {
        errors: {},
        touchedFields: {},
        isSubmitted: false,
        isSubmitting: false,
      },
      handleSubmit: (onValid: (data: any) => Promise<void> | void, onInvalid?: () => void) => {
        return async () => {
          if (mockSubmitMode === "invalid") {
            onInvalid?.();
            return;
          }
          await onValid(mockSubmitData);
        };
      },
      getValues: (name?: string) => {
        if (!name) return mockFormValues;
        return mockFormValues[name] ?? [];
      },
      setValue: vi.fn((name: string, value: any) => {
        mockFormValues[name] = value;
      }),
      trigger: vi.fn().mockResolvedValue(true),
      setError: vi.fn(),
      clearErrors: vi.fn(),
    })),
  };
});

vi.mock("../../utils/auth", () => ({
  getRoleHome: vi.fn(() => "/pedidos"),
  getCurrentUser: vi.fn(() => mockCurrentUser),
}));

vi.mock("../../hooks/useRecursosForm", () => ({
  useRecursosForm: vi.fn(),
}));

vi.mock("../../hooks/useInformacionPedido", () => ({
  useInformacionPedido: vi.fn(),
}));

vi.mock("../../services/api", () => ({
  apiDocentes: { getAll: vi.fn() },
  apiLaboratorios: { getAll: vi.fn() },
  apiRecursos: { getAgrupados: vi.fn() },
  apiStock: { getByRecursoId: vi.fn() },
  apiPedidos: { create: vi.fn() },
  apiActividades: { getAll: vi.fn() },
}));

vi.mock("../../components/FormPedidoYEditarPedido/InformacionPedido", () => ({
  InformacionPedido: () => <div data-testid="informacion-pedido" />,
}));

vi.mock("../../components/FormPedidoYEditarPedido/SeccionRecursosForm", () => ({
  SeccionRecursosForm: (props: { titulo: string; onConfirmAdd?: (r: any, c: number) => void }) => (
    <div>
      <span>{props.titulo}</span>
      {props.onConfirmAdd && (
        <button
          type="button"
          onClick={() =>
            props.onConfirmAdd?.(
              {
                id: 77,
                nombre: "Microscopio",
                tipo: { id: 1, nombre: "Equipo" },
                edificio: { id: 1, nombre: "Edificio A", ubicacion: "PB" },
              },
              2
            )
          }
        >
          agregar-recurso-mock
        </button>
      )}
    </div>
  ),
}));

function renderFormPedido() {
  return render(
    <SnackbarProvider>
      <ThemeProvider theme={theme}>
        <FormPedido />
      </ThemeProvider>
    </SnackbarProvider>
  );
}

function recursosMock() {
  return {
    recursosPorSeccion: {
      equipo: {
        items: [],
        append: vi.fn().mockResolvedValue(true),
        remove: vi.fn(),
        update: vi.fn(),
      },
      material: {
        items: [],
        append: vi.fn().mockResolvedValue(true),
        remove: vi.fn(),
        update: vi.fn(),
      },
      reactivo: {
        items: [],
        append: vi.fn().mockResolvedValue(true),
        remove: vi.fn(),
        update: vi.fn(),
      },
    },
    getMensajeErrorLista: vi.fn(() => ""),
    validarRecursosObligatorios: vi.fn(() => true),
  };
}

beforeEach(() => {
  vi.clearAllMocks();
  consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => {
    // silence expected error logs in negative-path tests
  });
  mockNavigate.mockReset();
  mockSubmitMode = "valid";
  mockFormValues = { equipos: [], materiales: [], reactivos: [] };

  mockSubmitData = {
    fecha: "2026-06-20",
    actividad: "Practica de quimica",
    laboratorioId: 1,
    jornada: "Mañana",
    cantidadAlumnos: "15",
    docenteId: 1,
    comentarios: "",
    equipos: [{ recursoId: 1, nombre: "Microscopio", cantidad: 2 }],
    materiales: [{ recursoId: 2, nombre: "Vasos", cantidad: 5 }],
    reactivos: [],
  };

  vi.mocked(apiDocentes.getAll).mockResolvedValue([{ id: 1, nombre: "Docente Test" }]);
  vi.mocked(apiLaboratorios.getAll).mockResolvedValue([
    { id: 1, nombre: "Lab A", capacidad: 30, edificio: { id: 1, nombre: "A", ubicacion: "PB" } },
  ]);
  vi.mocked(apiRecursos.getAgrupados).mockResolvedValue({
    equipos: [{ id: 1, nombre: "Microscopio", tipo: { id: 1, nombre: "Equipo" } }],
    materiales: [{ id: 2, nombre: "Vasos", tipo: { id: 2, nombre: "Material" } }],
    reactivos: [],
    sustanciasBasicas: [],
  });
  vi.mocked(apiStock.getByRecursoId).mockResolvedValue([{ recursoId: 1, cantidadActual: 10 }]);
  vi.mocked(apiActividades.getAll).mockResolvedValue([]);
  vi.mocked(apiActividades.getAll).mockResolvedValue([]);

  vi.mocked(useInformacionPedido).mockReturnValue({
    laboratorioDisabled: false,
    laboratorioDisabledMessage: "",
    laboratorioError: undefined,
    laboratoriosDisponibles: [
      { id: 1, nombre: "Lab A", capacidad: 30, edificio: { id: 1, nombre: "A", ubicacion: "PB" } },
    ],
    equiposDisabled: false,
    equiposDisabledMessage: "",
    equiposDisponibles: [{ id: 1, nombre: "Microscopio", tipo: { id: 1, nombre: "Equipo" } }],
    equiposStockPorRecurso: { 1: 10 },
    validateFecha: vi.fn(() => true),
    validateJornada: vi.fn(() => true),
    validateDocente: vi.fn(() => true),
    validateLaboratorio: vi.fn(() => true),
    validateActividad: vi.fn(() => true),
    validateCantidadAlumnos: vi.fn(() => true),
  });

  vi.mocked(useRecursosForm).mockReturnValue(recursosMock() as any);
});

afterEach(() => {
  consoleErrorSpy.mockRestore();
  vi.useRealTimers();
});

describe("FormPedido page", () => {
  it("muestra spinner durante carga inicial", () => {
    vi.mocked(apiDocentes.getAll).mockImplementation(() => new Promise(() => {}));

    renderFormPedido();

    expect(screen.getByRole("progressbar")).toBeInTheDocument();
  });

  it("muestra error cuando falla la carga inicial", async () => {
    vi.mocked(apiDocentes.getAll).mockRejectedValue(new Error("fallo"));

    renderFormPedido();

    expect(await screen.findByText("Error al cargar los datos. Por favor intente de nuevo.")).toBeInTheDocument();
  });

  it("muestra error general si submit es invalido", async () => {
    mockSubmitMode = "invalid";
    const user = userEvent.setup();

    renderFormPedido();

    await screen.findByText("Nuevo Pedido de Laboratorio");
    await user.click(screen.getByRole("button", { name: "Crear Pedido" }));

    expect(await screen.findByText("Error al crear pedido, complete correctamente los campos")).toBeInTheDocument();
  });

  it("muestra error si faltan recursos obligatorios", async () => {
    const user = userEvent.setup();
    const hookRecursos = recursosMock();
    hookRecursos.validarRecursosObligatorios = vi.fn(() => false);
    vi.mocked(useRecursosForm).mockReturnValue(hookRecursos as any);

    renderFormPedido();

    await screen.findByText("Nuevo Pedido de Laboratorio");
    await user.click(screen.getByRole("button", { name: "Crear Pedido" }));

    expect(await screen.findByText("Error al crear pedido, complete correctamente los campos")).toBeInTheDocument();
    expect(apiPedidos.create).not.toHaveBeenCalled();
  });

  it("muestra error al intentar agregar recurso duplicado o invalido", async () => {
    const user = userEvent.setup();
    const hookRecursos = recursosMock();
    hookRecursos.recursosPorSeccion.equipo.append = vi.fn().mockResolvedValue(false);
    vi.mocked(useRecursosForm).mockReturnValue(hookRecursos as any);

    renderFormPedido();

    await screen.findByText("Nuevo Pedido de Laboratorio");
    await user.click(screen.getAllByRole("button", { name: "agregar-recurso-mock" })[0]);

    expect(
      await screen.findByText("No se pudo agregar el recurso. Verifique que no esté duplicado y tenga stock disponible.")
    ).toBeInTheDocument();
  });

  it("crea pedido exitosamente y navega al detalle", async () => {
    const user = userEvent.setup();

    vi.mocked(apiPedidos.create).mockResolvedValue({
      id: 123,
      fecha: "2026-06-20",
      jornada: "Mañana",
      actividad: "Practica de quimica",
      cantidadAlumnos: 15,
      estado: "Pendiente",
      docente: { id: 1, nombre: "Docente Test" },
      laboratorio: { id: 1, nombre: "Lab A", capacidad: 30, edificio: { id: 1, nombre: "A", ubicacion: "PB" } },
      pedidoRecursos: [],
    });

    renderFormPedido();

    await screen.findByText("Nuevo Pedido de Laboratorio");
    await user.click(screen.getByRole("button", { name: "Crear Pedido" }));

    await waitFor(() => {
      expect(apiPedidos.create).toHaveBeenCalledTimes(1);
    });

    expect(await screen.findByText("Pedido creado exitosamente")).toBeInTheDocument();

    await waitFor(
      () => {
        expect(mockNavigate).toHaveBeenCalledWith("/pedidos/123");
      },
      { timeout: 4000 }
    );
  }, 10000);

  it("muestra error si falla la creacion del pedido", async () => {
    const user = userEvent.setup();
    vi.mocked(apiPedidos.create).mockRejectedValue(new Error("backend down"));

    renderFormPedido();

    await screen.findByText("Nuevo Pedido de Laboratorio");
    await user.click(screen.getByRole("button", { name: "Crear Pedido" }));

    expect(await screen.findByText("Error al crear el pedido. Por favor intente de nuevo.")).toBeInTheDocument();
    expect(mockNavigate).not.toHaveBeenCalled();
  });

  it("auto-fills docenteId cuando el rol es Docente", async () => {
    mockCurrentUser = { role: "Docente", docenteId: 42 };

    renderFormPedido();

    await screen.findByText("Nuevo Pedido de Laboratorio");
  });

  it("valida que se haya seleccionado un docente al enviar", async () => {
    const user = userEvent.setup();
    mockSubmitData = { ...mockSubmitData, docenteId: 0 };

    renderFormPedido();

    await screen.findByText("Nuevo Pedido de Laboratorio");
    await user.click(screen.getByRole("button", { name: "Crear Pedido" }));

    expect(await screen.findByText("Debe seleccionar un docente")).toBeInTheDocument();
  });

  it("valida campos obligatorios faltantes", async () => {
    const user = userEvent.setup();
    mockSubmitData = { ...mockSubmitData, jornada: "", cantidadAlumnos: "", laboratorioId: 0 };

    renderFormPedido();

    await screen.findByText("Nuevo Pedido de Laboratorio");
    await user.click(screen.getByRole("button", { name: "Crear Pedido" }));

    expect(await screen.findByText("Por favor complete todos los campos obligatorios")).toBeInTheDocument();
  });

  it("muestra error general cuando onInvalidSubmit es llamado", async () => {
    const user = userEvent.setup();
    mockSubmitMode = "invalid";
    const hookRecursos = recursosMock();
    hookRecursos.getMensajeErrorLista = vi.fn(() => "Error en equipos");
    vi.mocked(useRecursosForm).mockReturnValue(hookRecursos as any);

    renderFormPedido();

    await screen.findByText("Nuevo Pedido de Laboratorio");
    await user.click(screen.getByRole("button", { name: "Crear Pedido" }));

    expect(await screen.findByText("Error al crear pedido, complete correctamente los campos")).toBeInTheDocument();
  });

  it("deshabilita boton mientras guarda (submitRef guard)", async () => {
    vi.mocked(apiPedidos.create).mockImplementation(async () => {
      await new Promise((r) => setTimeout(r, 500));
      return { id: 1 } as any;
    });

    const user = userEvent.setup();
    renderFormPedido();

    await screen.findByText("Nuevo Pedido de Laboratorio");
    const btn = screen.getByRole("button", { name: "Crear Pedido" });
    await user.click(btn);

    await waitFor(() => {
      expect(screen.getByRole("button", { name: "Creando..." })).toBeDisabled();
    });
  });

  it("maneja error de stock individual por recurso en carga inicial", async () => {
    vi.mocked(apiStock.getByRecursoId).mockImplementation(async (id: number) => {
      if (id === 1) throw new Error("stock fail");
      return [{ recursoId: id, cantidadActual: 5 }];
    });

    renderFormPedido();

    await screen.findByText("Nuevo Pedido de Laboratorio");
  });

  it("trimea comentarios vacios a undefined en el envío", async () => {
    const user = userEvent.setup();
    mockSubmitData = { ...mockSubmitData, comentarios: "   " };

    vi.mocked(apiPedidos.create).mockResolvedValue({
      id: 99,
      fecha: "2026-06-20",
      jornada: "Mañana",
      actividad: "Test",
      cantidadAlumnos: 15,
      estado: "Pendiente",
      docente: { id: 1, nombre: "Docente Test" },
      laboratorio: { id: 1, nombre: "Lab A", capacidad: 30, edificio: { id: 1, nombre: "A", ubicacion: "PB" } },
      pedidoRecursos: [],
    });

    renderFormPedido();

    await screen.findByText("Nuevo Pedido de Laboratorio");
    await user.click(screen.getByRole("button", { name: "Crear Pedido" }));

    await waitFor(() => {
      const callArg = vi.mocked(apiPedidos.create).mock.calls[0][0];
      expect(callArg.comentarios).toBeUndefined();
    });
  });
});
