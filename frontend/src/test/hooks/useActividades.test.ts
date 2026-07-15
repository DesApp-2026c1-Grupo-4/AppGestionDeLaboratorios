import { renderHook, act } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { useActividades } from "../../hooks/useActividades";

const mockMostrarSnackbar = vi.fn();
vi.mock("../../hooks/useSnackbar", () => ({
  useSnackbar: () => ({ mostrarSnackbar: mockMostrarSnackbar }),
}));

const mockGetAll = vi.fn();
const mockCreate = vi.fn();
const mockUpdate = vi.fn();
const mockDelete = vi.fn();
vi.mock("../../services/api", () => ({
  apiActividades: {
    getAll: (...args: any[]) => mockGetAll(...args),
    create: (...args: any[]) => mockCreate(...args),
    update: (...args: any[]) => mockUpdate(...args),
    delete: (...args: any[]) => mockDelete(...args),
  },
  apiLaboratorios: {
    getAll: vi.fn().mockResolvedValue([{ id: 1, nombre: "Lab A" }]),
  },
}));

describe("useActividades", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("fetchActividades carga actividades correctamente", async () => {
    const data = [{ id: 1, nombre: "Actividad 1", recursos: [] }];
    mockGetAll.mockResolvedValue(data);
    const { result } = renderHook(() => useActividades());
    await act(async () => {
      await result.current.fetchActividades();
    });
    expect(result.current.actividades).toEqual(data);
  });

  it("fetchActividades muestra error si falla", async () => {
    mockGetAll.mockRejectedValue(new Error("fail"));
    const { result } = renderHook(() => useActividades());
    await act(async () => {
      await result.current.fetchActividades();
    });
    expect(mockMostrarSnackbar).toHaveBeenCalledWith("No se pudieron cargar las actividades.", "error");
  });

  it("createActividad crea y refetch", async () => {
    mockCreate.mockResolvedValue({ id: 1 });
    mockGetAll.mockResolvedValue([{ id: 1, nombre: "Nueva" }]);
    const { result } = renderHook(() => useActividades());
    let ok = false;
    await act(async () => {
      ok = await result.current.createActividad({ nombre: "Nueva", laboratorioId: 1, recursos: [] });
    });
    expect(ok).toBe(true);
    expect(mockCreate).toHaveBeenCalledWith({ nombre: "Nueva", laboratorioId: 1, recursos: [] });
    expect(mockMostrarSnackbar).toHaveBeenCalledWith("Actividad creada correctamente.", "success");
    expect(result.current.actividades).toEqual([{ id: 1, nombre: "Nueva" }]);
  });

  it("createActividad muestra error si falla", async () => {
    mockCreate.mockRejectedValue(new Error("fail"));
    const { result } = renderHook(() => useActividades());
    let ok = true;
    await act(async () => {
      ok = await result.current.createActividad({ nombre: "Nueva", laboratorioId: 1, recursos: [] });
    });
    expect(ok).toBe(false);
    expect(mockMostrarSnackbar).toHaveBeenCalledWith("No se pudo crear la actividad.", "error");
  });

  it("updateActividad actualiza y refetch", async () => {
    mockUpdate.mockResolvedValue({ id: 1 });
    mockGetAll.mockResolvedValue([{ id: 1, nombre: "Actualizada" }]);
    const { result } = renderHook(() => useActividades());
    let ok = false;
    await act(async () => {
      ok = await result.current.updateActividad(1, { nombre: "Actualizada", laboratorioId: 1 });
    });
    expect(ok).toBe(true);
    expect(mockUpdate).toHaveBeenCalledWith(1, { nombre: "Actualizada", laboratorioId: 1 });
    expect(mockMostrarSnackbar).toHaveBeenCalledWith("Actividad actualizada correctamente.", "success");
    expect(result.current.actividades).toEqual([{ id: 1, nombre: "Actualizada" }]);
  });

  it("updateActividad muestra error si falla", async () => {
    mockUpdate.mockRejectedValue(new Error("fail"));
    const { result } = renderHook(() => useActividades());
    let ok = true;
    await act(async () => {
      ok = await result.current.updateActividad(1, { nombre: "X", laboratorioId: 1 });
    });
    expect(ok).toBe(false);
    expect(mockMostrarSnackbar).toHaveBeenCalledWith("No se pudo actualizar la actividad.", "error");
  });

  it("deleteActividad elimina y refetch", async () => {
    mockDelete.mockResolvedValue(undefined);
    mockGetAll.mockResolvedValue([]);
    const { result } = renderHook(() => useActividades());
    let ok = false;
    await act(async () => {
      ok = await result.current.deleteActividad(1);
    });
    expect(ok).toBe(true);
    expect(mockDelete).toHaveBeenCalledWith(1);
    expect(mockMostrarSnackbar).toHaveBeenCalledWith("Actividad eliminada correctamente.", "success");
  });

  it("deleteActividad muestra error si falla", async () => {
    mockDelete.mockRejectedValue(new Error("fail"));
    const { result } = renderHook(() => useActividades());
    let ok = true;
    await act(async () => {
      ok = await result.current.deleteActividad(1);
    });
    expect(ok).toBe(false);
    expect(mockMostrarSnackbar).toHaveBeenCalledWith("No se pudo eliminar la actividad.", "error");
  });

  it("fetchLaboratorios carga laboratorios", async () => {
    const { result } = renderHook(() => useActividades());
    await act(async () => {
      await result.current.fetchLaboratorios();
    });
    expect(result.current.laboratorios).toEqual([{ id: 1, nombre: "Lab A" }]);
  });

  it("loading se actualiza durante fetchActividades", async () => {
    let resolve: (v: any) => void;
    mockGetAll.mockReturnValue(new Promise((r) => { resolve = r; }));
    const { result } = renderHook(() => useActividades());
    let promise: Promise<void>;
    act(() => { promise = result.current.fetchActividades(); });
    expect(result.current.loading).toBe(true);
    await act(async () => { resolve!([{ id: 1, nombre: "A", recursos: [] }]); await promise; });
    expect(result.current.loading).toBe(false);
  });
});
