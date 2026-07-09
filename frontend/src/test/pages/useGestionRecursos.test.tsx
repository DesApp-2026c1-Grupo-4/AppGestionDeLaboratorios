import { renderHook, waitFor, act } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { useGestionRecursos } from "../../hooks/useGestionRecursos";
import { SnackbarContext } from "../../hooks/useSnackbar";
import type { ReactNode } from "react";

const mockMostrarSnackbar = vi.fn();

const mockGetAllRecursos = vi.fn();
const mockGetAgrupados = vi.fn();
const mockGetAllEquipos = vi.fn();
const mockGetDetallados = vi.fn();
const mockGetAllLaboratorios = vi.fn();
const mockGetAllEdificios = vi.fn();
const mockGetAllTipos = vi.fn();
const mockCreateRecurso = vi.fn();
const mockUpdateRecurso = vi.fn();
const mockDeleteRecurso = vi.fn();
const mockCreateMovimiento = vi.fn();
const mockGetByRecursoId = vi.fn();
const mockGetByReactivo = vi.fn();
const mockCreateVinculo = vi.fn();
const mockUpdateVinculo = vi.fn();
const mockDeleteVinculo = vi.fn();

const mockCreateEquipo = vi.fn();
const mockUpdateEquipo = vi.fn();
const mockDeleteEquipo = vi.fn();
const mockCreateHistorialEquipo = vi.fn();
const mockCreateLaboratorio = vi.fn();
const mockUpdateLaboratorio = vi.fn();
const mockDeleteLaboratorio = vi.fn();
const mockCreateEdificio = vi.fn();
const mockUpdateEdificio = vi.fn();
const mockDeleteEdificio = vi.fn();

vi.mock("../../services/api", () => ({
  apiRecursos: {
    getAll: (...args: any[]) => mockGetAllRecursos(...args),
    getAllPaginated: async (...args: any[]) => ({ data: await mockGetAllRecursos(...args) }),
    create: (...args: any[]) => mockCreateRecurso(...args),
    update: (...args: any[]) => mockUpdateRecurso(...args),
    delete: (...args: any[]) => mockDeleteRecurso(...args),
  },
  apiStock: {
    getAgrupados: (...args: any[]) => mockGetAgrupados(...args),
    createMovimiento: (...args: any[]) => mockCreateMovimiento(...args),
    getByRecursoId: (...args: any[]) => mockGetByRecursoId(...args),
  },
  apiEquipos: {
    getAll: (...args: any[]) => mockGetAllEquipos(...args),
    getAllPaginated: async (...args: any[]) => ({ data: await mockGetAllEquipos(...args) }),
    getDetallados: (...args: any[]) => mockGetDetallados(...args),
    create: (...args: any[]) => mockCreateEquipo(...args),
    update: (...args: any[]) => mockUpdateEquipo(...args),
    delete: (...args: any[]) => mockDeleteEquipo(...args),
    createHistorial: (...args: any[]) => mockCreateHistorialEquipo(...args),
  },
  apiLaboratorios: {
    getAll: (...args: any[]) => mockGetAllLaboratorios(...args),
    getAllPaginated: async (...args: any[]) => ({ data: await mockGetAllLaboratorios(...args) }),
    create: (...args: any[]) => mockCreateLaboratorio(...args),
    update: (...args: any[]) => mockUpdateLaboratorio(...args),
    delete: (...args: any[]) => mockDeleteLaboratorio(...args),
  },
  apiEdificios: {
    getAll: (...args: any[]) => mockGetAllEdificios(...args),
    getAllPaginated: async (...args: any[]) => ({ data: await mockGetAllEdificios(...args) }),
    create: (...args: any[]) => mockCreateEdificio(...args),
    update: (...args: any[]) => mockUpdateEdificio(...args),
    delete: (...args: any[]) => mockDeleteEdificio(...args),
  },
  apiTiposRecurso: {
    getAll: (...args: any[]) => mockGetAllTipos(...args),
  },
  apiReactivosSustancias: {
    getByReactivo: (...args: any[]) => mockGetByReactivo(...args),
    create: (...args: any[]) => mockCreateVinculo(...args),
    update: (...args: any[]) => mockUpdateVinculo(...args),
    delete: (...args: any[]) => mockDeleteVinculo(...args),
  },
}));

function wrapper({ children }: { children: ReactNode }) {
  return (
    <SnackbarContext.Provider value={{ mostrarSnackbar: mockMostrarSnackbar }}>
      {children}
    </SnackbarContext.Provider>
  );
}

const tiposRecurso = [
  { id: 1, nombre: "material" },
  { id: 2, nombre: "reactivo" },
  { id: 3, nombre: "equipo" },
  { id: 4, nombre: "sustancia_basica" },
];

const recursosMock = [
  { id: 1, nombre: "Alcohol", tipoId: 1, unidad: "litro", requierePreparacion: false, esReutilizable: false },
  { id: 2, nombre: "Reactivo A", tipoId: 2, unidad: "ml", requierePreparacion: false, esReutilizable: false },
];

const stockMock = {
  materiales: [
    { recursoId: 1, cantidadActual: 50, recurso: { id: 1, nombre: "Alcohol", tipo: { id: 1, nombre: "material" } } },
  ],
  reactivos: [
    { recursoId: 2, cantidadActual: 30, recurso: { id: 2, nombre: "Reactivo A", tipo: { id: 2, nombre: "reactivo" } } },
  ],
  sustanciasBasicas: [],
};

describe("useGestionRecursos", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mockGetAllRecursos.mockResolvedValue(recursosMock);
    mockGetAgrupados.mockResolvedValue(stockMock);
    mockGetAllEquipos.mockResolvedValue([]);
    mockGetDetallados.mockResolvedValue([]);
    mockGetAllLaboratorios.mockResolvedValue([]);
    mockGetAllEdificios.mockResolvedValue([]);
    mockGetAllTipos.mockResolvedValue(tiposRecurso);
    mockGetByRecursoId.mockResolvedValue([]);
    mockGetByReactivo.mockResolvedValue([]);
    mockCreateVinculo.mockResolvedValue({});
    mockUpdateVinculo.mockResolvedValue({});
    mockDeleteVinculo.mockResolvedValue({});
  });

  it("inicializa datos al llamar inicializar", async () => {
    const { result } = renderHook(() => useGestionRecursos(), { wrapper });

    expect(result.current.loading).toBe(true);
    result.current.inicializar();

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.recursos).toHaveLength(2);
    expect(result.current.stock).toHaveLength(2);
  });

  it("actualizarStock crea movimiento y refresca todo el stock", async () => {
    mockCreateMovimiento.mockResolvedValue({});
    mockGetAgrupados.mockResolvedValue(stockMock);

    const { result } = renderHook(() => useGestionRecursos(), { wrapper });
    result.current.inicializar();
    await waitFor(() => expect(result.current.loading).toBe(false));

    await result.current.actualizarStock(1, "sumar", 10, undefined, 1);

    expect(mockCreateMovimiento).toHaveBeenCalledWith({
      recursoId: 1,
      cantidad: 10,
      tipo: "ingreso",
      edificioId: 1,
    });
    expect(mockGetAgrupados).toHaveBeenCalled();
    expect(mockMostrarSnackbar).toHaveBeenCalledWith(
      "Se sumó 10 unidad(es) de stock correctamente",
      "success"
    );
  });

  it("actualizarStock muestra snackbar al restar", async () => {
    mockCreateMovimiento.mockResolvedValue({});
    mockGetAgrupados.mockResolvedValue(stockMock);

    const { result } = renderHook(() => useGestionRecursos(), { wrapper });
    result.current.inicializar();
    await waitFor(() => expect(result.current.loading).toBe(false));

    await result.current.actualizarStock(1, "restar", 5, "desecho", 1);

    expect(mockCreateMovimiento).toHaveBeenCalledWith({
      recursoId: 1,
      cantidad: 5,
      tipo: "desecho",
      edificioId: 1,
    });
    expect(mockMostrarSnackbar).toHaveBeenCalledWith(
      "Se restó 5 unidad(es) de stock correctamente",
      "success"
    );
  });

  it("crearRecurso vincula sustancias y refresca stock", async () => {
    mockCreateRecurso.mockResolvedValue({ id: 10, nombre: "Reactivo X" });
    mockGetByRecursoId.mockResolvedValue([
      { recursoId: 10, cantidadActual: 0, esDerivado: true, sustancias: [] },
    ]);

    const { result } = renderHook(() => useGestionRecursos(), { wrapper });
    result.current.inicializar();
    await waitFor(() => expect(result.current.loading).toBe(false));

    const sustancias = [
      { sustanciaId: 1, cantidad: 2.5 },
    ];

    const newId = await result.current.crearRecurso(
      { nombre: "Reactivo X", tipo_nombre: "reactivo", unidad: "ml", requiere_preparacion: true, es_reutilizable: false },
      sustancias
    );

    expect(newId).toBe(10);
    expect(mockCreateVinculo).toHaveBeenCalledWith({
      reactivoId: 10,
      sustanciaId: 1,
      cantidad: 2.5,
    });
    expect(mockGetByRecursoId).toHaveBeenCalledWith(10);
  });

  it("editarRecurso con sustancias vincula y refresca stock", async () => {
    mockGetByReactivo.mockResolvedValue([]);
    mockUpdateRecurso.mockResolvedValue({});

    const { result } = renderHook(() => useGestionRecursos(), { wrapper });
    result.current.inicializar();
    await waitFor(() => expect(result.current.loading).toBe(false));

    const sustancias = [
      { sustanciaId: 1, cantidad: 3.0, id: 5 },
      { sustanciaId: 2, cantidad: 1.5 },
    ];

    await result.current.editarRecurso(2,
      { nombre: "Reactivo A", tipo_nombre: "reactivo", unidad: "ml", requiere_preparacion: true, es_reutilizable: false },
      sustancias
    );

    expect(mockUpdateRecurso).toHaveBeenCalled();
    expect(mockUpdateVinculo).toHaveBeenCalledWith(5, { cantidad: 3.0 });
    expect(mockCreateVinculo).toHaveBeenCalledWith({
      reactivoId: 2,
      sustanciaId: 2,
      cantidad: 1.5,
    });
    expect(mockGetByRecursoId).toHaveBeenCalledWith(2);
  });

  it("crearRecurso sin sustancias no vincula", async () => {
    mockCreateRecurso.mockResolvedValue({ id: 11, nombre: "Simple" });

    const { result } = renderHook(() => useGestionRecursos(), { wrapper });
    result.current.inicializar();
    await waitFor(() => expect(result.current.loading).toBe(false));

    await result.current.crearRecurso(
      { nombre: "Simple", tipo_nombre: "material", unidad: "kg", requiere_preparacion: false, es_reutilizable: false }
    );

    expect(mockCreateVinculo).not.toHaveBeenCalled();
    expect(mockGetByRecursoId).not.toHaveBeenCalled();
  });

  it("getTipoIdPorNombre retorna el id correcto", async () => {
    const { result } = renderHook(() => useGestionRecursos(), { wrapper });
    result.current.inicializar();
    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.getTipoIdPorNombre("reactivo")).toBe(2);
    expect(result.current.getTipoIdPorNombre("Reactivo")).toBe(2);
    expect(result.current.getTipoIdPorNombre("INEXISTENTE")).toBe(0);
  });

  it("getStock retorna cantidad total", async () => {
    const { result } = renderHook(() => useGestionRecursos(), { wrapper });
    result.current.inicializar();
    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.getStock(1)).toBe(50);
    expect(result.current.getStock(2)).toBe(30);
    expect(result.current.getStock(999)).toBe(0);
  });

  it("eliminarRecurso elimina recurso y stock", async () => {
    mockDeleteRecurso.mockResolvedValue(undefined);

    const { result } = renderHook(() => useGestionRecursos(), { wrapper });
    result.current.inicializar();
    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.recursos).toHaveLength(2);
    await act(async () => { await result.current.eliminarRecurso(1); });
    await waitFor(() => expect(result.current.recursos).toHaveLength(1));
    expect(mockDeleteRecurso).toHaveBeenCalledWith(1);
  });

  it("crearEquipo crea equipo y su historial", async () => {
    mockCreateEquipo.mockResolvedValue({ id: 99, recursoId: 1, estado: "disponible", laboratorioId: 1, esMovible: true, cantidadUsos: 10 });
    mockCreateHistorialEquipo.mockResolvedValue({});
    mockGetAllEquipos.mockResolvedValue([]);
    mockGetDetallados.mockResolvedValue([]);

    const { result } = renderHook(() => useGestionRecursos(), { wrapper });
    result.current.inicializar();
    await waitFor(() => expect(result.current.loading).toBe(false));

    await result.current.crearEquipo({ recurso_id: 1, estado: "disponible", laboratorio_id: 1, es_movible: true });

    expect(mockCreateEquipo).toHaveBeenCalled();
    expect(mockCreateHistorialEquipo).toHaveBeenCalledWith({ equipoId: 99, estadoNuevo: "disponible", comentario: "Ingreso del equipo", tipo: "ingreso" });
    expect(mockMostrarSnackbar).toHaveBeenCalledWith("Equipo creado correctamente", "success");
  });

  it("crearEquipo maneja error", async () => {
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    mockCreateEquipo.mockRejectedValue(new Error("fail"));

    const { result } = renderHook(() => useGestionRecursos(), { wrapper });
    result.current.inicializar();
    await waitFor(() => expect(result.current.loading).toBe(false));

    await result.current.crearEquipo({ recurso_id: 1, estado: "disponible", laboratorio_id: 1, es_movible: true });

    expect(mockMostrarSnackbar).toHaveBeenCalledWith("Error al crear el equipo", "error");
    consoleSpy.mockRestore();
  });

  it("editarEquipo con cambio de estado crea historial", async () => {
    mockGetDetallados.mockResolvedValue([{
      id: 99, recursoNombre: "Microscopio", estado: "disponible", esMovible: true, cantidadUsos: 10,
      recursoId: 1, recurso: { id: 1, nombre: "Microscopio", tipo: { id: 3, nombre: "equipo" }, unidad: "unidad" },
      laboratorio: { id: 1, nombre: "Lab A", capacidad: 20, edificio: { id: 1, nombre: "Central", ubicacion: "PB" } },
      laboratorioNombre: "Lab A",
    }]);
    mockGetAllEquipos.mockResolvedValue([{ id: 99, recurso: { id: 1 }, estado: "disponible", laboratorio: { id: 1 }, esMovible: true, cantidadUsos: 10 }]);
    mockUpdateEquipo.mockResolvedValue({});
    mockCreateHistorialEquipo.mockResolvedValue({});

    const { result } = renderHook(() => useGestionRecursos(), { wrapper });
    result.current.inicializar();
    await waitFor(() => expect(result.current.loading).toBe(false));
    await waitFor(() => expect(result.current.equiposDetallados.length).toBeGreaterThan(0));

    await result.current.editarEquipo(99, { recurso_id: 1, estado: "mantenimiento", laboratorio_id: 1, es_movible: false }, "cambio");

    expect(mockUpdateEquipo).toHaveBeenCalled();
    expect(mockCreateHistorialEquipo).toHaveBeenCalledWith({ equipoId: 99, estadoNuevo: "mantenimiento", comentario: "cambio", tipo: "arreglo" });
    expect(mockMostrarSnackbar).toHaveBeenCalledWith("Equipo actualizado correctamente", "success");
  });

  it("editarEquipo sin cambio de estado no crea historial", async () => {
    mockGetDetallados.mockResolvedValue([{
      id: 99, recursoNombre: "Microscopio", estado: "disponible", esMovible: true, cantidadUsos: 10,
      recursoId: 1, recurso: { id: 1, nombre: "Microscopio", tipo: { id: 3, nombre: "equipo" }, unidad: "unidad" },
      laboratorio: { id: 1, nombre: "Lab A", capacidad: 20, edificio: { id: 1, nombre: "Central", ubicacion: "PB" } },
      laboratorioNombre: "Lab A",
    }]);
    mockGetAllEquipos.mockResolvedValue([{ id: 99, recurso: { id: 1 }, estado: "disponible", laboratorio: { id: 1 }, esMovible: true, cantidadUsos: 10 }]);
    mockUpdateEquipo.mockResolvedValue({});

    const { result } = renderHook(() => useGestionRecursos(), { wrapper });
    result.current.inicializar();
    await waitFor(() => expect(result.current.loading).toBe(false));
    await waitFor(() => expect(result.current.equiposDetallados.length).toBeGreaterThan(0));

    await result.current.editarEquipo(99, { recurso_id: 1, estado: "disponible", laboratorio_id: 1, es_movible: true });

    expect(mockCreateHistorialEquipo).not.toHaveBeenCalled();
    expect(mockMostrarSnackbar).toHaveBeenCalledWith("Equipo actualizado correctamente", "success");
  });

  it("editarEquipo maneja error", async () => {
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    mockUpdateEquipo.mockRejectedValue(new Error("fail"));

    const { result } = renderHook(() => useGestionRecursos(), { wrapper });
    result.current.inicializar();
    await waitFor(() => expect(result.current.loading).toBe(false));

    await result.current.editarEquipo(999, { recurso_id: 1, estado: "disponible", laboratorio_id: 1, es_movible: true });

    expect(mockMostrarSnackbar).toHaveBeenCalledWith("Error al editar el equipo", "error");
    consoleSpy.mockRestore();
  });

  it("eliminarEquipo elimina y muestra snackbar", async () => {
    mockDeleteEquipo.mockResolvedValue(undefined);

    const { result } = renderHook(() => useGestionRecursos(), { wrapper });
    result.current.inicializar();
    await waitFor(() => expect(result.current.loading).toBe(false));

    await result.current.eliminarEquipo(1);
    expect(mockDeleteEquipo).toHaveBeenCalledWith(1);
    expect(mockMostrarSnackbar).toHaveBeenCalledWith("Equipo eliminado correctamente", "success");
  });

  it("eliminarEquipo maneja error", async () => {
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    mockDeleteEquipo.mockRejectedValue(new Error("fail"));

    const { result } = renderHook(() => useGestionRecursos(), { wrapper });
    result.current.inicializar();
    await waitFor(() => expect(result.current.loading).toBe(false));

    await result.current.eliminarEquipo(1);
    expect(mockMostrarSnackbar).toHaveBeenCalledWith("Error al eliminar el equipo", "error");
    consoleSpy.mockRestore();
  });

  it("crearLaboratorio exitosamente", async () => {
    mockCreateLaboratorio.mockResolvedValue({ id: 10, nombre: "Lab X", capacidad: 30, edificioId: 1 });

    const { result } = renderHook(() => useGestionRecursos(), { wrapper });
    result.current.inicializar();
    await waitFor(() => expect(result.current.loading).toBe(false));

    await act(async () => { await result.current.crearLaboratorio({ nombre: "Lab X", capacidad: 30, edificio_id: 1 }); });
    expect(mockCreateLaboratorio).toHaveBeenCalled();
    await waitFor(() => expect(result.current.laboratorios).toHaveLength(1));
    expect(mockMostrarSnackbar).toHaveBeenCalledWith("Laboratorio creado correctamente", "success");
  });

  it("crearLaboratorio maneja error", async () => {
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    mockCreateLaboratorio.mockRejectedValue(new Error("fail"));

    const { result } = renderHook(() => useGestionRecursos(), { wrapper });
    result.current.inicializar();
    await waitFor(() => expect(result.current.loading).toBe(false));

    await result.current.crearLaboratorio({ nombre: "Lab X", capacidad: 30, edificio_id: 1 });
    expect(mockMostrarSnackbar).toHaveBeenCalledWith("Error al crear el laboratorio", "error");
    consoleSpy.mockRestore();
  });

  it("editarLaboratorio exitosamente", async () => {
    mockUpdateLaboratorio.mockResolvedValue({});
    mockGetAllLaboratorios.mockResolvedValue([{ id: 5, nombre: "Lab Y", capacidad: 20, edificio: { id: 1, nombre: "Central", ubicacion: "PB" } }]);

    const { result } = renderHook(() => useGestionRecursos(), { wrapper });
    result.current.inicializar();
    await waitFor(() => expect(result.current.loading).toBe(false));

    await result.current.editarLaboratorio(5, { nombre: "Lab Editado", capacidad: 25, edificio_id: 1 });
    expect(mockUpdateLaboratorio).toHaveBeenCalled();
    expect(mockMostrarSnackbar).toHaveBeenCalledWith("Laboratorio actualizado correctamente", "success");
  });

  it("editarLaboratorio maneja error", async () => {
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    mockUpdateLaboratorio.mockRejectedValue(new Error("fail"));

    const { result } = renderHook(() => useGestionRecursos(), { wrapper });
    result.current.inicializar();
    await waitFor(() => expect(result.current.loading).toBe(false));

    await result.current.editarLaboratorio(5, { nombre: "X", capacidad: 10, edificio_id: 1 });
    expect(mockMostrarSnackbar).toHaveBeenCalledWith("Error al editar el laboratorio", "error");
    consoleSpy.mockRestore();
  });

  it("eliminarLaboratorio exitosamente", async () => {
    mockDeleteLaboratorio.mockResolvedValue(undefined);
    mockGetAllLaboratorios.mockResolvedValue([{ id: 5, nombre: "Lab Y", capacidad: 20, edificio: { id: 1, nombre: "Central", ubicacion: "PB" } }]);

    const { result } = renderHook(() => useGestionRecursos(), { wrapper });
    result.current.inicializar();
    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.laboratorios).toHaveLength(1);
    await act(async () => { await result.current.eliminarLaboratorio(5); });
    await waitFor(() => expect(result.current.laboratorios).toHaveLength(0));
    expect(mockMostrarSnackbar).toHaveBeenCalledWith("Laboratorio eliminado correctamente", "success");
  });

  it("eliminarLaboratorio maneja error", async () => {
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    mockDeleteLaboratorio.mockRejectedValue(new Error("fail"));

    const { result } = renderHook(() => useGestionRecursos(), { wrapper });
    result.current.inicializar();
    await waitFor(() => expect(result.current.loading).toBe(false));

    await result.current.eliminarLaboratorio(5);
    expect(mockMostrarSnackbar).toHaveBeenCalledWith("Error al eliminar el laboratorio", "error");
    consoleSpy.mockRestore();
  });

  it("crearEdificio exitosamente", async () => {
    mockCreateEdificio.mockResolvedValue({ id: 7, nombre: "Norte", ubicacion: "Norte" });

    const { result } = renderHook(() => useGestionRecursos(), { wrapper });
    result.current.inicializar();
    await waitFor(() => expect(result.current.loading).toBe(false));

    await act(async () => { await result.current.crearEdificio({ nombre: "Norte", ubicacion: "Norte" }); });
    expect(mockCreateEdificio).toHaveBeenCalled();
    await waitFor(() => expect(result.current.edificios).toHaveLength(1));
    expect(mockMostrarSnackbar).toHaveBeenCalledWith("Edificio creado correctamente", "success");
  });

  it("crearEdificio maneja error", async () => {
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    mockCreateEdificio.mockRejectedValue(new Error("fail"));

    const { result } = renderHook(() => useGestionRecursos(), { wrapper });
    result.current.inicializar();
    await waitFor(() => expect(result.current.loading).toBe(false));

    await result.current.crearEdificio({ nombre: "X", ubicacion: "X" });
    expect(mockMostrarSnackbar).toHaveBeenCalledWith("Error al crear el edificio", "error");
    consoleSpy.mockRestore();
  });

  it("eliminarEdificio exitosamente", async () => {
    mockDeleteEdificio.mockResolvedValue(undefined);
    mockGetAllEdificios.mockResolvedValue([{ id: 7, nombre: "Norte", ubicacion: "Norte" }]);

    const { result } = renderHook(() => useGestionRecursos(), { wrapper });
    result.current.inicializar();
    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.edificios).toHaveLength(1);
    await act(async () => { await result.current.eliminarEdificio(7); });
    await waitFor(() => expect(result.current.edificios).toHaveLength(0));
    expect(mockMostrarSnackbar).toHaveBeenCalledWith("Edificio eliminado correctamente", "success");
  });

  it("eliminarEdificio maneja error", async () => {
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    mockDeleteEdificio.mockRejectedValue(new Error("fail"));

    const { result } = renderHook(() => useGestionRecursos(), { wrapper });
    result.current.inicializar();
    await waitFor(() => expect(result.current.loading).toBe(false));

    await result.current.eliminarEdificio(7);
    expect(mockMostrarSnackbar).toHaveBeenCalledWith("Error al eliminar el edificio", "error");
    consoleSpy.mockRestore();
  });

  it("actualizarStock maneja error", async () => {
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    mockCreateMovimiento.mockRejectedValue(new Error("fail"));

    const { result } = renderHook(() => useGestionRecursos(), { wrapper });
    result.current.inicializar();
    await waitFor(() => expect(result.current.loading).toBe(false));

    await result.current.actualizarStock(1, "sumar", 5);
    expect(consoleSpy).toHaveBeenCalled();
    consoleSpy.mockRestore();
  });

  it("crearRecurso lanza error si tipo_nombre no existe", async () => {
    const { result } = renderHook(() => useGestionRecursos(), { wrapper });
    result.current.inicializar();
    await waitFor(() => expect(result.current.loading).toBe(false));

    await expect(
      result.current.crearRecurso({ nombre: "Bad", unidad: "kg", tipo_nombre: "INEXISTENTE", requiere_preparacion: false, es_reutilizable: false })
    ).rejects.toThrow("Tipo de recurso no encontrado");
  });

  it("editarRecurso lanza error si tipo_nombre no existe", async () => {
    const { result } = renderHook(() => useGestionRecursos(), { wrapper });
    result.current.inicializar();
    await waitFor(() => expect(result.current.loading).toBe(false));

    await expect(
      result.current.editarRecurso(1, { nombre: "X", unidad: "u", tipo_nombre: "INEXISTENTE", requiere_preparacion: false, es_reutilizable: false })
    ).rejects.toThrow("Tipo de recurso no encontrado");
  });

  it("editarRecurso sin sustancias no vincula", async () => {
    mockUpdateRecurso.mockResolvedValue({});

    const { result } = renderHook(() => useGestionRecursos(), { wrapper });
    result.current.inicializar();
    await waitFor(() => expect(result.current.loading).toBe(false));

    await result.current.editarRecurso(1, { nombre: "Editado", unidad: "kg", tipo_id: 1, requiere_preparacion: false, es_reutilizable: false });
    expect(mockUpdateRecurso).toHaveBeenCalled();
    expect(mockCreateVinculo).not.toHaveBeenCalled();
    expect(mockGetByRecursoId).not.toHaveBeenCalled();
  });

  it("vincularSustancias en edicion elimina enlaces removidos", async () => {
    mockGetByReactivo.mockResolvedValue([
      { id: 10, reactivoId: 2, sustanciaId: 1, cantidad: 1 },
      { id: 11, reactivoId: 2, sustanciaId: 2, cantidad: 2 },
    ]);
    mockUpdateRecurso.mockResolvedValue({});
    mockDeleteVinculo.mockResolvedValue({});
    mockGetByRecursoId.mockResolvedValue([{ recursoId: 2, cantidadActual: 0 }]);

    const { result } = renderHook(() => useGestionRecursos(), { wrapper });
    result.current.inicializar();
    await waitFor(() => expect(result.current.loading).toBe(false));

    await result.current.editarRecurso(2, { nombre: "Reactivo A", tipo_id: 2, unidad: "ml", requiere_preparacion: true, es_reutilizable: false }, [
      { sustanciaId: 2, cantidad: 3, id: 11 },
    ]);

    expect(mockDeleteVinculo).toHaveBeenCalledWith(10);
    expect(mockUpdateVinculo).toHaveBeenCalledWith(11, { cantidad: 3 });
  });
});
