import { renderHook, waitFor, act } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { usePostClase } from "../../hooks/usePostClase";

const mockNavigate = vi.fn();
vi.mock("react-router", () => ({
  useNavigate: () => mockNavigate,
}));

const mockGetById = vi.fn();
const mockGetAllRecursos = vi.fn();
const mockGetByPedido = vi.fn();
const mockGetMovimientosByPedido = vi.fn();
const mockGetHistorialByPedido = vi.fn();
const mockCreateHistorial = vi.fn();
const mockUpdateHistorial = vi.fn();
const mockDeleteHistorial = vi.fn();
const mockCreateMovimiento = vi.fn();
const mockUpdateMovimiento = vi.fn();
const mockDeleteMovimiento = vi.fn();

vi.mock("../../services/api", () => ({
  apiPedidos: { getById: (...args: any[]) => mockGetById(...args) },
  apiRecursos: { getAll: (...args: any[]) => mockGetAllRecursos(...args) },
  apiReservas: { getByPedido: (...args: any[]) => mockGetByPedido(...args) },
  apiStock: {
    getMovimientosByPedido: (...args: any[]) => mockGetMovimientosByPedido(...args),
    createMovimiento: (...args: any[]) => mockCreateMovimiento(...args),
    updateMovimiento: (...args: any[]) => mockUpdateMovimiento(...args),
    deleteMovimiento: (...args: any[]) => mockDeleteMovimiento(...args),
  },
  apiEquipos: {
    getHistorialByPedido: (...args: any[]) => mockGetHistorialByPedido(...args),
    createHistorial: (...args: any[]) => mockCreateHistorial(...args),
    updateHistorial: (...args: any[]) => mockUpdateHistorial(...args),
    deleteHistorial: (...args: any[]) => mockDeleteHistorial(...args),
  },
}));

const pedidoMock = {
  id: 12,
  estado: "Aceptado",
  fecha: "2026-06-15",
  jornada: "Mañana",
  actividad: "Práctica de prueba",
  cantidadAlumnos: 20,
  comentarios: "",
  docente: { id: 1, nombre: "Juan Pérez" },
  laboratorio: { id: 1, nombre: "Lab Química" },
  pedidoRecursos: [
    { recurso: { id: 1, nombre: "Microscopio", tipo: { nombre: "equipo" }, esReutilizable: true } },
    { recurso: { id: 2, nombre: "Pipetas", tipo: { nombre: "material" }, esReutilizable: true } },
  ],
} as any;

const recursosMock = [
  { id: 1, nombre: "Microscopio", tipo_nombre: "equipo", unidad: "unidades" },
  { id: 2, nombre: "Pipetas", tipo_nombre: "material", unidad: "unidades" },
] as any;

const historialMock = {
  id: 5,
  equipoId: 99,
  pedidoId: 12,
  estadoNuevo: "mantenimiento",
  comentario: "test",
  createdAt: "2026-06-01T10:00:00Z",
  updatedAt: "2026-06-01T10:00:00Z",
};

beforeEach(() => {
  vi.clearAllMocks();
  mockGetById.mockResolvedValue(pedidoMock);
  mockGetAllRecursos.mockResolvedValue(recursosMock);
  mockGetByPedido.mockRejectedValue(new Error("sin reserva"));
  mockGetMovimientosByPedido.mockResolvedValue([]);
  mockGetHistorialByPedido.mockResolvedValue([]);
});

describe("usePostClase", () => {
  it("carga pedido y recursos al montarse", async () => {
    const { result } = renderHook(() => usePostClase("12"));
    expect(result.current.loading).toBe(true);
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.pedido?.id).toBe(12);
    expect(result.current.recursos).toHaveLength(2);
  });

  it("setea error si falla la carga del pedido", async () => {
    mockGetById.mockRejectedValue(new Error("fail"));
    const { result } = renderHook(() => usePostClase("12"));
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.error).toBe("Error al cargar los datos del pedido");
  });

  it("crea historial de equipo con handleConfirmarCambioEstado", async () => {
    const nuevoHistorial = { ...historialMock, equipoId: 99 };
    mockCreateHistorial.mockResolvedValue(nuevoHistorial);

    const { result } = renderHook(() => usePostClase("12"));
    await waitFor(() => expect(result.current.loading).toBe(false));

    act(() => result.current.setEquipoTarget({ id: 99, recurso_id: 1, estado: "disponible" }));

    await act(async () => {
      await result.current.handleConfirmarCambioEstado("mantenimiento", "Revisar");
    });

    expect(mockCreateHistorial).toHaveBeenCalledWith({
      equipoId: 99,
      pedidoId: 12,
      estadoNuevo: "mantenimiento",
      tipo: "desperfecto",
      comentario: "Revisar",
    });
    expect(result.current.reportesEquiposMap.get(99)?.estadoNuevo).toBe("mantenimiento");
    expect(result.current.reportesEquiposMap.get(99)?.estadoNuevo).toBe("mantenimiento");
    expect(result.current.mensajeOk).toContain("Equipo #99");
  });

  it("actualiza historial existente con handleConfirmarCambioEstado", async () => {
    mockGetHistorialByPedido.mockResolvedValue([historialMock]);
    const updated = { ...historialMock, estadoNuevo: "fuera_servicio" };
    mockUpdateHistorial.mockResolvedValue(updated);

    const { result } = renderHook(() => usePostClase("12"));
    await waitFor(() => expect(result.current.loading).toBe(false));

    act(() => {
      result.current.setEquipoTarget({ id: 99, recurso_id: 1, estado: "disponible" });
      result.current.setHistorialEditando(historialMock);
    });

    await act(async () => {
      await result.current.handleConfirmarCambioEstado("fuera_servicio");
    });

    expect(mockUpdateHistorial).toHaveBeenCalledWith(5, {
      estadoNuevo: "fuera_servicio",
      comentario: undefined,
    });
  });

  it("elimina historial con handleEliminarHistorial", async () => {
    mockGetHistorialByPedido.mockResolvedValue([historialMock]);
    mockDeleteHistorial.mockResolvedValue({ success: true });

    const { result } = renderHook(() => usePostClase("12"));
    await waitFor(() => expect(result.current.loading).toBe(false));

    act(() => result.current.setEquipoTarget({ id: 99, recurso_id: 1, estado: "disponible" }));

    await act(async () => {
      await result.current.handleEliminarHistorial(5);
    });

    expect(mockDeleteHistorial).toHaveBeenCalledWith(5);
    expect(result.current.reportesEquiposMap.has(99)).toBe(false);
  });

  it("crea movimiento de descarte con handleConfirmarDescarte", async () => {
    mockCreateMovimiento.mockResolvedValue({ id: 200 });

    const { result } = renderHook(() => usePostClase("12"));
    await waitFor(() => expect(result.current.loading).toBe(false));

    act(() => {
      result.current.setDescarteTarget({
        recurso: { id: 2, nombre: "Pipetas", unidad: "unidades" },
        cantidadMaxima: 10,
        tipo: "expirado",
        edificiosDisponibles: [{ id: 1, nombre: "Edificio A", cantidad: 5 }],
      });
    });

    await act(async () => {
      await result.current.handleConfirmarDescarte(5, 1);
    });

    expect(mockCreateMovimiento).toHaveBeenCalledWith({
      recursoId: 2,
      tipo: "expirado",
      cantidad: 5,
      pedidoId: 12,
      edificioId: 1,
    });
  });

  it("actualiza movimiento de descarte existente con handleConfirmarDescarte", async () => {
    const existingMov = { id: 200, recursoId: 2, cantidad: 3, tipo: "expirado", edificioId: 1 };
    mockGetMovimientosByPedido.mockImplementation((_pid: number, tipo?: string) =>
      tipo === "en_uso"
        ? Promise.resolve([{ recursoId: 2, cantidad: 10, edificio: { id: 1, nombre: "Edif A" } }])
        : Promise.resolve([existingMov])
    );
    mockUpdateMovimiento.mockResolvedValue({ success: true });

    const { result } = renderHook(() => usePostClase("12"));
    await waitFor(() => expect(result.current.loading).toBe(false));

    act(() => {
      result.current.setDescarteTarget({
        recurso: { id: 2, nombre: "Pipetas", unidad: "unidades" },
        cantidadMaxima: 10,
        tipo: "expirado",
        edificiosDisponibles: [{ id: 1, nombre: "Edificio A", cantidad: 5 }],
      });
    });

    await act(async () => {
      await result.current.handleConfirmarDescarte(7, 1);
    });

    expect(mockUpdateMovimiento).toHaveBeenCalledWith(200, { cantidad: 7 });
  });

  it("elimina descarte con handleEliminarDescarte", async () => {
    mockDeleteMovimiento.mockResolvedValue({ success: true });

    const { result } = renderHook(() => usePostClase("12"));
    await waitFor(() => expect(result.current.loading).toBe(false));

    act(() => {
      result.current.setDescarteTarget({
        recurso: { id: 2, nombre: "Pipetas", unidad: "unidades" },
        cantidadMaxima: 10,
        tipo: "expirado",
        edificiosDisponibles: [{ id: 1, nombre: "Edificio A", cantidad: 5 }],
      });
    });

    await act(async () => {
      await result.current.handleEliminarDescarte(200);
    });

    expect(mockDeleteMovimiento).toHaveBeenCalledWith(200);
  });

  it("navega al listado de pedidos con handleVolver", async () => {
    const { result } = renderHook(() => usePostClase("12"));
    await waitFor(() => expect(result.current.loading).toBe(false));
    act(() => result.current.handleVolver());
    expect(mockNavigate).toHaveBeenCalledWith("/pedidos");
  });

  it("getEdificiosParaRecurso devuelve edificios agrupados desde enUsoMovs", async () => {
    const enUso = [
      { recursoId: 2, cantidad: 5, edificio: { id: 1, nombre: "Edificio A" } },
      { recursoId: 2, cantidad: 3, edificio: { id: 2, nombre: "Edificio B" } },
    ];
    mockGetMovimientosByPedido.mockImplementation((_pid: number, tipo?: string) =>
      tipo === "en_uso" ? Promise.resolve(enUso) : Promise.resolve([])
    );

    const { result } = renderHook(() => usePostClase("12"));
    await waitFor(() => expect(result.current.loading).toBe(false));

    const edificios = result.current.getEdificiosParaRecurso(2);
    expect(edificios).toHaveLength(2);
    expect(edificios.find((e) => e.id === 1)?.cantidad).toBe(5);
    expect(edificios.find((e) => e.id === 2)?.cantidad).toBe(3);
  });

  it("getCantidadMaximaDescarte calcula correctamente restando el otro tipo", async () => {
    const descartes = [
      { id: 1, recursoId: 2, cantidad: 3, tipo: "expirado", edificioId: 1 },
    ];
    mockGetMovimientosByPedido.mockImplementation((_pid: number, tipo?: string) =>
      tipo === "en_uso"
        ? Promise.resolve([{ recursoId: 2, cantidad: 10, edificio: { id: 1, nombre: "Edif A" } }])
        : Promise.resolve(descartes)
    );

    const { result } = renderHook(() => usePostClase("12"));
    await waitFor(() => expect(result.current.loading).toBe(false));

    const maxRotura = result.current.getCantidadMaximaDescarte(2, "rotura");
    expect(maxRotura).toBe(7);
  });
});
