import { describe, expect, it, vi, beforeEach } from "vitest";

const { mockGet, mockPost, mockPut, mockPatch, mockDelete } = vi.hoisted(() => ({
  mockGet: vi.fn(),
  mockPost: vi.fn(),
  mockPut: vi.fn(),
  mockPatch: vi.fn(),
  mockDelete: vi.fn(),
}));

vi.mock("axios", () => ({
  default: {
    create: () => ({
      get: (...args: any[]) => mockGet(...args),
      post: (...args: any[]) => mockPost(...args),
      put: (...args: any[]) => mockPut(...args),
      patch: (...args: any[]) => mockPatch(...args),
      delete: (...args: any[]) => mockDelete(...args),
      interceptors: {
        request: { use: vi.fn() },
        response: { use: vi.fn() },
      },
    }),
  },
}));

import {
  apiDocentes,
  apiEdificios,
  apiLaboratorios,
  apiTiposRecurso,
  apiRecursos,
  apiEquipos,
  apiPedidos,
  apiPersonalMantenimiento,
  apiStock,
  apiReactivosSustancias,
  apiHistorial,
  apiTareas,
  apiReservas,
  apiDisponibilidad,
  apiActividades,
  apiUsuarios,
} from "../../services/api";

beforeEach(() => vi.clearAllMocks());

describe("apiDocentes", () => {
  it("getAll llama GET /docentes", async () => {
    mockGet.mockResolvedValue({ data: [{ id: 1, nombre: "Juan" }] });
    const result = await apiDocentes.getAll();
    expect(mockGet).toHaveBeenCalledWith("/docentes");
    expect(result).toEqual([{ id: 1, nombre: "Juan" }]);
  });
});

describe("apiEdificios", () => {
  it("getAll llama GET /edificios via fetchAllPaginated con 1 pagina", async () => {
    mockGet.mockResolvedValue({ data: { data: [{ id: 1 }], meta: { total: 1, page: 1, limit: 1000, totalPages: 1 } } });
    const result = await apiEdificios.getAll();
    expect(mockGet).toHaveBeenCalledWith("/edificios?page=1&limit=1000");
    expect(result).toEqual([{ id: 1 }]);
  });

  it("getAll con fetchAllPaginated con multiples paginas", async () => {
    mockGet
      .mockResolvedValueOnce({ data: { data: [{ id: 1 }], meta: { total: 2, page: 1, limit: 1, totalPages: 2 } } })
      .mockResolvedValueOnce({ data: { data: [{ id: 2 }], meta: { total: 2, page: 2, limit: 1, totalPages: 2 } } });
    const result = await apiEdificios.getAll();
    expect(mockGet).toHaveBeenCalledTimes(2);
    expect(result).toEqual([{ id: 1 }, { id: 2 }]);
  });

  it("getAllPaginated llama GET /edificios con paginacion", async () => {
    mockGet.mockResolvedValue({ data: { data: [], meta: { total: 0, page: 1, limit: 10, totalPages: 0 } } });
    await apiEdificios.getAllPaginated({ page: 1, limit: 10 });
    expect(mockGet).toHaveBeenCalledWith("/edificios?page=1&limit=10");
  });

  it("getById llama GET /edificios/:id", async () => {
    mockGet.mockResolvedValue({ data: { id: 1, nombre: "A" } });
    const result = await apiEdificios.getById(1);
    expect(mockGet).toHaveBeenCalledWith("/edificios/1");
  });

  it("create llama POST /edificios", async () => {
    mockPost.mockResolvedValue({ data: { id: 2 } });
    await apiEdificios.create({ nombre: "B", ubicacion: "UB" });
    expect(mockPost).toHaveBeenCalledWith("/edificios", { nombre: "B", ubicacion: "UB" });
  });

  it("update llama PUT /edificios/:id", async () => {
    mockPut.mockResolvedValue({ data: {} });
    await apiEdificios.update(1, { nombre: "A2" });
    expect(mockPut).toHaveBeenCalledWith("/edificios/1", { nombre: "A2" });
  });

  it("delete llama DELETE /edificios/:id", async () => {
    mockDelete.mockResolvedValue({ data: undefined });
    await apiEdificios.delete(1);
    expect(mockDelete).toHaveBeenCalledWith("/edificios/1");
  });
});

describe("apiLaboratorios", () => {
  it("getAll llama GET /laboratorios via fetchAllPaginated", async () => {
    mockGet.mockResolvedValue({ data: { data: [], meta: { total: 0, page: 1, limit: 1000, totalPages: 1 } } });
    const result = await apiLaboratorios.getAll();
    expect(mockGet).toHaveBeenCalledWith("/laboratorios?page=1&limit=1000");
    expect(result).toEqual([]);
  });

  it("getAllPaginated llama GET /laboratorios con paginacion", async () => {
    mockGet.mockResolvedValue({ data: { data: [], meta: { total: 0, page: 1, limit: 10, totalPages: 0 } } });
    await apiLaboratorios.getAllPaginated({ page: 1, limit: 10 });
    expect(mockGet).toHaveBeenCalledWith("/laboratorios?page=1&limit=10");
  });

  it("getById llama GET /laboratorios/:id", async () => {
    mockGet.mockResolvedValue({ data: { id: 1, nombre: "Lab" } });
    await apiLaboratorios.getById(1);
    expect(mockGet).toHaveBeenCalledWith("/laboratorios/1");
  });

  it("create llama POST /laboratorios", async () => {
    mockPost.mockResolvedValue({ data: { id: 2 } });
    await apiLaboratorios.create({ nombre: "Lab2", capacidad: 20, edificioId: 1 });
    expect(mockPost).toHaveBeenCalledWith("/laboratorios", { nombre: "Lab2", capacidad: 20, edificioId: 1 });
  });

  it("update llama PUT /laboratorios/:id", async () => {
    mockPut.mockResolvedValue({ data: {} });
    await apiLaboratorios.update(1, { nombre: "LabUpd" });
    expect(mockPut).toHaveBeenCalledWith("/laboratorios/1", { nombre: "LabUpd" });
  });

  it("delete llama DELETE /laboratorios/:id", async () => {
    mockDelete.mockResolvedValue({ data: undefined });
    await apiLaboratorios.delete(1);
    expect(mockDelete).toHaveBeenCalledWith("/laboratorios/1");
  });
});

describe("apiTiposRecurso", () => {
  it("getAll llama GET /tipos-recurso", async () => {
    mockGet.mockResolvedValue({ data: [{ id: 1, nombre: "equipo" }] });
    const result = await apiTiposRecurso.getAll();
    expect(mockGet).toHaveBeenCalledWith("/tipos-recurso");
    expect(result).toEqual([{ id: 1, nombre: "equipo" }]);
  });
});

describe("apiRecursos", () => {
  it("getAll llama GET /recursos via fetchAllPaginated", async () => {
    mockGet.mockResolvedValue({ data: { data: [], meta: { total: 0, page: 1, limit: 1000, totalPages: 1 } } });
    const result = await apiRecursos.getAll();
    expect(mockGet).toHaveBeenCalledWith("/recursos?page=1&limit=1000");
    expect(result).toEqual([]);
  });

  it("getAllPaginated llama GET /recursos con paginacion", async () => {
    mockGet.mockResolvedValue({ data: { data: [], meta: { total: 0, page: 1, limit: 10, totalPages: 0 } } });
    await apiRecursos.getAllPaginated({ page: 1, limit: 10 });
    expect(mockGet).toHaveBeenCalledWith("/recursos?page=1&limit=10");
  });

  it("getById llama GET /recursos/:id", async () => {
    mockGet.mockResolvedValue({ data: { id: 1 } });
    await apiRecursos.getById(1);
    expect(mockGet).toHaveBeenCalledWith("/recursos/1");
  });

  it("getAgrupados llama GET /recursos/agrupados", async () => {
    mockGet.mockResolvedValue({ data: { equipos: [], materiales: [], reactivos: [] } });
    await apiRecursos.getAgrupados();
    expect(mockGet).toHaveBeenCalledWith("/recursos/agrupados");
  });

  it("create llama POST /recursos", async () => {
    mockPost.mockResolvedValue({ data: { id: 1 } });
    const result = await apiRecursos.create({ nombre: "Nuevo", tipoRecursoId: 1, requierePreparacion: false });
    expect(mockPost).toHaveBeenCalledWith("/recursos", { nombre: "Nuevo", tipoRecursoId: 1, requierePreparacion: false });
    expect(result).toEqual({ id: 1 });
  });

  it("update llama PUT /recursos/:id", async () => {
    mockPut.mockResolvedValue({ data: {} });
    await apiRecursos.update(1, { nombre: "Upd" });
    expect(mockPut).toHaveBeenCalledWith("/recursos/1", { nombre: "Upd" });
  });

  it("delete llama DELETE /recursos/:id", async () => {
    mockDelete.mockResolvedValue({ data: undefined });
    await apiRecursos.delete(1);
    expect(mockDelete).toHaveBeenCalledWith("/recursos/1");
  });
});

describe("apiEquipos", () => {
  it("getAll llama GET /equipos via fetchAllPaginated", async () => {
    mockGet.mockResolvedValue({ data: { data: [], meta: { total: 0, page: 1, limit: 1000, totalPages: 1 } } });
    const result = await apiEquipos.getAll();
    expect(mockGet).toHaveBeenCalledWith("/equipos?page=1&limit=1000");
    expect(result).toEqual([]);
  });

  it("getAllPaginated llama GET /equipos con paginacion", async () => {
    mockGet.mockResolvedValue({ data: { data: [], meta: { total: 0, page: 1, limit: 10, totalPages: 0 } } });
    await apiEquipos.getAllPaginated({ page: 1, limit: 10 });
    expect(mockGet).toHaveBeenCalledWith("/equipos?page=1&limit=10");
  });

  it("getById llama GET /equipos/:id", async () => {
    mockGet.mockResolvedValue({ data: {} });
    await apiEquipos.getById(1);
    expect(mockGet).toHaveBeenCalledWith("/equipos/1");
  });

  it("getByEdificio llama GET /equipos/edificio/:edificioId", async () => {
    mockGet.mockResolvedValue({ data: [] });
    await apiEquipos.getByEdificio(3);
    expect(mockGet).toHaveBeenCalledWith("/equipos/edificio/3");
  });

  it("getDetallados llama GET /equipos/detallado", async () => {
    mockGet.mockResolvedValue({ data: [] });
    await apiEquipos.getDetallados();
    expect(mockGet).toHaveBeenCalledWith("/equipos/detallado");
  });

  it("updateEstado llama PUT /equipos/:id", async () => {
    mockPut.mockResolvedValue({ data: {} });
    await apiEquipos.updateEstado(1, "operativo");
    expect(mockPut).toHaveBeenCalledWith("/equipos/1", { estado: "operativo" });
  });

  it("create llama POST /equipos", async () => {
    mockPost.mockResolvedValue({ data: { id: 1 } });
    await apiEquipos.create({ recursoId: 1, numeroSerie: "S001" });
    expect(mockPost).toHaveBeenCalledWith("/equipos", { recursoId: 1, numeroSerie: "S001" });
  });

  it("update llama PUT /equipos/:id", async () => {
    mockPut.mockResolvedValue({ data: {} });
    await apiEquipos.update(1, { numeroSerie: "S002" });
    expect(mockPut).toHaveBeenCalledWith("/equipos/1", { numeroSerie: "S002" });
  });

  it("delete llama DELETE /equipos/:id", async () => {
    mockDelete.mockResolvedValue({ data: undefined });
    await apiEquipos.delete(1);
    expect(mockDelete).toHaveBeenCalledWith("/equipos/1");
  });

  it("createHistorial llama POST /equipos/historial", async () => {
    mockPost.mockResolvedValue({ data: { id: 1 } });
    await apiEquipos.createHistorial({ equipoId: 1, pedidoId: 1, estadoNuevo: "mantenimiento", tipo: "desperfecto" });
    expect(mockPost).toHaveBeenCalledWith("/equipos/historial", expect.objectContaining({ equipoId: 1 }));
  });

  it("updateHistorial llama PUT /equipos/historial/:id", async () => {
    mockPut.mockResolvedValue({ data: {} });
    await apiEquipos.updateHistorial(1, { estadoNuevo: "operativo" });
    expect(mockPut).toHaveBeenCalledWith("/equipos/historial/1", { estadoNuevo: "operativo" });
  });

  it("completarMantenimiento llama PATCH", async () => {
    mockPatch.mockResolvedValue({ data: {} });
    await apiEquipos.completarMantenimiento(1, 5);
    expect(mockPatch).toHaveBeenCalledWith(expect.stringContaining("/completar-mantenimiento"));
  });

  it("completarMantenimiento sin pedidoId", async () => {
    mockPatch.mockResolvedValue({ data: {} });
    await apiEquipos.completarMantenimiento(1);
    expect(mockPatch).toHaveBeenCalledWith("/equipos/1/completar-mantenimiento");
  });

  it("deleteHistorial llama DELETE", async () => {
    mockDelete.mockResolvedValue({ data: {} });
    await apiEquipos.deleteHistorial(1);
    expect(mockDelete).toHaveBeenCalledWith("/equipos/historial/1");
  });

  it("getHistorialByPedido llama GET", async () => {
    mockGet.mockResolvedValue({ data: [] });
    await apiEquipos.getHistorialByPedido(5);
    expect(mockGet).toHaveBeenCalledWith("/equipos/historial?pedidoId=5");
  });

  it("getHistorialByEquipo llama GET", async () => {
    mockGet.mockResolvedValue({ data: [] });
    await apiEquipos.getHistorialByEquipo(3);
    expect(mockGet).toHaveBeenCalledWith("/equipos/3/historial");
  });

  it("getHistorialEstadisticasPorTipo llama GET", async () => {
    mockGet.mockResolvedValue({ data: {} });
    await apiEquipos.getHistorialEstadisticasPorTipo(2);
    expect(mockGet).toHaveBeenCalledWith(expect.stringContaining("/equipos/historial/estadisticas/tipos?equipoId=2"));
  });

  it("arreglarEquipo llama PATCH /equipos/:id/arreglar", async () => {
    mockPatch.mockResolvedValue({ data: {} });
    await apiEquipos.arreglarEquipo(1);
    expect(mockPatch).toHaveBeenCalledWith("/equipos/1/arreglar");
  });
});

describe("apiPedidos", () => {
  it("getById llama GET /pedidos/:id", async () => {
    mockGet.mockResolvedValue({ data: { id: 1 } });
    const result = await apiPedidos.getById(1);
    expect(mockGet).toHaveBeenCalledWith("/pedidos/1");
    expect(result).toEqual({ id: 1 });
  });

  it("getAll sin parametros llama GET /pedidos", async () => {
    mockGet.mockResolvedValue({ data: { data: [], meta: { total: 0, page: 1, limit: 10, totalPages: 0 } } });
    await apiPedidos.getAll();
    expect(mockGet).toHaveBeenCalledWith("/pedidos");
  });

  it("getAll con parametros construye query", async () => {
    mockGet.mockResolvedValue({ data: { data: [], meta: { total: 0, page: 1, limit: 10, totalPages: 0 } } });
    await apiPedidos.getAll({ page: 2, limit: 20 });
    expect(mockGet).toHaveBeenCalledWith("/pedidos?page=2&limit=20");
  });

  it("getAll con filtros de estado y fecha", async () => {
    mockGet.mockResolvedValue({ data: { data: [], meta: { total: 0, page: 1, limit: 10, totalPages: 0 } } });
    await apiPedidos.getAll({ estado: "Aceptado", fecha: "2026-06-01" });
    expect(mockGet).toHaveBeenCalledWith("/pedidos?estado=Aceptado&fecha=2026-06-01");
  });

  it("getAll con docenteId y personalMantenimientoId", async () => {
    mockGet.mockResolvedValue({ data: { data: [], meta: { total: 0, page: 1, limit: 10, totalPages: 0 } } });
    await apiPedidos.getAll({ docenteId: 3, personalMantenimientoId: 5 });
    expect(mockGet).toHaveBeenCalledWith("/pedidos?docenteId=3&personalMantenimientoId=5");
  });

  it("create llama POST /pedidos", async () => {
    mockPost.mockResolvedValue({ data: { id: 1 } });
    const payload = { fecha: "2026-06-01", jornada: "Mañana", actividad: "Test", cantidadAlumnos: 20, docenteId: 1, laboratorioId: 1, equipos: [], materiales: [], reactivos: [] };
    await apiPedidos.create(payload);
    expect(mockPost).toHaveBeenCalledWith("/pedidos", payload);
  });

  it("updateEstado llama PATCH", async () => {
    mockPatch.mockResolvedValue({ data: {} });
    await apiPedidos.updateEstado(1, "En Curso");
    expect(mockPatch).toHaveBeenCalledWith("/pedidos/1/estado", { estado: "En Curso" });
  });

  it("updateLaboratorioEvaluacion llama PUT", async () => {
    mockPut.mockResolvedValue({ data: { success: true, laboratorio: { id: 2, nombre: "Lab2", capacidad: 20 } } });
    const result = await apiPedidos.updateLaboratorioEvaluacion(1, 2);
    expect(mockPut).toHaveBeenCalledWith("/pedidos/1/evaluacion/laboratorio", { laboratorioId: 2 });
    expect(result.success).toBe(true);
  });

  it("updateCantidadRecurso llama PUT segun tipo", async () => {
    mockPut.mockResolvedValue({ data: { success: true, recurso: {} } });
    await apiPedidos.updateCantidadRecurso(1, 1, 5, "equipos");
    expect(mockPut).toHaveBeenCalledWith("/pedidos/1/evaluacion/equipos/1", { cantidad: 5 });
  });

  it("aprobar llama POST /pedidos/:id/aprobar", async () => {
    mockPost.mockResolvedValue({ data: {} });
    await apiPedidos.aprobar(1, 5);
    expect(mockPost).toHaveBeenCalledWith("/pedidos/1/aprobar", { personalMantenimientoId: 5 });
  });

  it("rechazar llama POST /pedidos/:id/rechazar", async () => {
    mockPost.mockResolvedValue({ data: {} });
    await apiPedidos.rechazar(1, "motivo");
    expect(mockPost).toHaveBeenCalledWith("/pedidos/1/rechazar", { justificacion: "motivo" });
  });

  it("validarDisponibilidad llama POST", async () => {
    mockPost.mockResolvedValue({ data: { valido: true, conflictos: [], recursosInsuficientes: [] } });
    const result = await apiPedidos.validarDisponibilidad(1, { laboratorioId: 1, fecha: "2026-06-01", jornada: "Mañana" });
    expect(mockPost).toHaveBeenCalledWith("/pedidos/1/validar-disponibilidad", { laboratorioId: 1, fecha: "2026-06-01", jornada: "Mañana" });
    expect(result.valido).toBe(true);
  });

  it("getRecursosStock llama GET", async () => {
    mockGet.mockResolvedValue({ data: {} });
    await apiPedidos.getRecursosStock(1);
    expect(mockGet).toHaveBeenCalledWith("/pedidos/1/recursos-stock");
  });

  it("getRecursosAgrupadosPedido llama GET", async () => {
    mockGet.mockResolvedValue({ data: {} });
    await apiPedidos.getRecursosAgrupadosPedido(1);
    expect(mockGet).toHaveBeenCalledWith("/pedidos/1/recursos-agrupados");
  });

  it("update llama PUT /pedidos/:id", async () => {
    mockPut.mockResolvedValue({ data: { id: 1 } });
    const result = await apiPedidos.update(1, { cantidadAlumnos: 25 });
    expect(mockPut).toHaveBeenCalledWith("/pedidos/1", { cantidadAlumnos: 25 });
    expect(result).toEqual({ id: 1 });
  });

  it("eliminarRecursoEvaluacion llama DELETE", async () => {
    mockDelete.mockResolvedValue({ data: { success: true, message: "ok" } });
    const result = await apiPedidos.eliminarRecursoEvaluacion(1, 5, "equipos");
    expect(mockDelete).toHaveBeenCalledWith("/pedidos/1/evaluacion/equipos/5");
    expect(result.success).toBe(true);
  });

  it("agregarRecursoEvaluacion llama POST", async () => {
    mockPost.mockResolvedValue({ data: { success: true, recurso: { id: 1, nombre: "R1", cantidad: 3 } } });
    const result = await apiPedidos.agregarRecursoEvaluacion(1, 5, 3, "materiales");
    expect(mockPost).toHaveBeenCalledWith("/pedidos/1/evaluacion/materiales", { recursoId: 5, cantidad: 3 });
    expect(result.success).toBe(true);
  });

  it("updateJustificacionEvaluacion llama PUT", async () => {
    mockPut.mockResolvedValue({ data: { success: true, justificacion: "ok" } });
    const result = await apiPedidos.updateJustificacionEvaluacion(1, "just");
    expect(mockPut).toHaveBeenCalledWith("/pedidos/1/evaluacion/justificacion", { justificacion: "just" });
    expect(result.success).toBe(true);
  });

  it("getPrevistaStock llama GET", async () => {
    mockGet.mockResolvedValue({ data: {} });
    await apiPedidos.getPrevistaStock(1);
    expect(mockGet).toHaveBeenCalledWith("/pedidos/1/prevista-stock");
  });

  it("getStockRecursosPedido llama GET", async () => {
    mockGet.mockResolvedValue({ data: {} });
    await apiPedidos.getStockRecursosPedido(1, 2);
    expect(mockGet).toHaveBeenCalledWith("/pedidos/1/stock-recursos?edificioId=2");
  });

  it("getStockRecursosPedido sin edificioId", async () => {
    mockGet.mockResolvedValue({ data: {} });
    await apiPedidos.getStockRecursosPedido(1);
    expect(mockGet).toHaveBeenCalledWith("/pedidos/1/stock-recursos");
  });
});

describe("apiPersonalMantenimiento", () => {
  it("getAll llama GET /personal-mantenimiento", async () => {
    mockGet.mockResolvedValue({ data: [] });
    await apiPersonalMantenimiento.getAll();
    expect(mockGet).toHaveBeenCalledWith("/personal-mantenimiento");
  });
});

describe("apiStock", () => {
  it("getAgrupados llama GET /stock/agrupados", async () => {
    mockGet.mockResolvedValue({ data: {} });
    await apiStock.getAgrupados();
    expect(mockGet).toHaveBeenCalledWith("/stock/agrupados");
  });

  it("createMovimiento llama POST /stock/movimiento", async () => {
    mockPost.mockResolvedValue({ data: { id: 1 } });
    const result = await apiStock.createMovimiento({ recursoId: 1, cantidad: 5, tipo: "ingreso" });
    expect(mockPost).toHaveBeenCalledWith("/stock/movimiento", { recursoId: 1, cantidad: 5, tipo: "ingreso" });
    expect(result).toEqual({ id: 1 });
  });

  it("deleteMovimiento llama DELETE", async () => {
    mockDelete.mockResolvedValue({ data: {} });
    await apiStock.deleteMovimiento(1);
    expect(mockDelete).toHaveBeenCalledWith("/stock/movimiento/1");
  });

  it("getByRecursoId llama GET /stock/:recursoId", async () => {
    mockGet.mockResolvedValue({ data: [] });
    await apiStock.getByRecursoId(3);
    expect(mockGet).toHaveBeenCalledWith("/stock/3");
  });

  it("getByTipo llama GET /stock/tipo/:tipo", async () => {
    mockGet.mockResolvedValue({ data: [] });
    await apiStock.getByTipo("material");
    expect(mockGet).toHaveBeenCalledWith("/stock/tipo/material");
  });

  it("getMovimientosByPedido llama GET", async () => {
    mockGet.mockResolvedValue({ data: [] });
    await apiStock.getMovimientosByPedido(1, "expirado");
    expect(mockGet).toHaveBeenCalledWith(expect.stringContaining("pedidoId=1"));
    expect(mockGet).toHaveBeenCalledWith(expect.stringContaining("tipo=expirado"));
  });

  it("getMovimientosByPedido sin tipo", async () => {
    mockGet.mockResolvedValue({ data: [] });
    await apiStock.getMovimientosByPedido(1);
    expect(mockGet).toHaveBeenCalledWith("/stock/movimientos?pedidoId=1");
  });

  it("getHistorial llama GET", async () => {
    mockGet.mockResolvedValue({ data: [] });
    await apiStock.getHistorial(1, 2);
    expect(mockGet).toHaveBeenCalledWith(expect.stringContaining("/stock/1/historial"));
    expect(mockGet).toHaveBeenCalledWith(expect.stringContaining("edificioId=2"));
  });

  it("getHistorial sin edificioId", async () => {
    mockGet.mockResolvedValue({ data: [] });
    await apiStock.getHistorial(1);
    expect(mockGet).toHaveBeenCalledWith("/stock/1/historial");
  });

  it("getEstadisticasPorTipo llama GET", async () => {
    mockGet.mockResolvedValue({ data: {} });
    await apiStock.getEstadisticasPorTipo();
    expect(mockGet).toHaveBeenCalledWith("/stock/movimientos/estadisticas/tipos");
  });

  it("getEstadisticasPorRecurso llama GET", async () => {
    mockGet.mockResolvedValue({ data: [] });
    await apiStock.getEstadisticasPorRecurso(3);
    expect(mockGet).toHaveBeenCalledWith(expect.stringContaining("estadisticas/recursos"));
  });

  it("getEstadisticasPorRecursoEdificio llama GET", async () => {
    mockGet.mockResolvedValue({ data: [] });
    await apiStock.getEstadisticasPorRecursoEdificio();
    expect(mockGet).toHaveBeenCalledWith("/stock/movimientos/estadisticas/recursos-edificio");
  });

  it("updateMovimiento llama PUT", async () => {
    mockPut.mockResolvedValue({ data: {} });
    await apiStock.updateMovimiento(1, { cantidad: 10 });
    expect(mockPut).toHaveBeenCalledWith("/stock/movimiento/1", { cantidad: 10 });
  });
});

describe("apiReactivosSustancias", () => {
  it("getByReactivo llama GET", async () => {
    mockGet.mockResolvedValue({ data: [] });
    await apiReactivosSustancias.getByReactivo(1);
    expect(mockGet).toHaveBeenCalledWith("/reactivos-sustancias/reactivo/1");
  });

  it("create llama POST", async () => {
    mockPost.mockResolvedValue({ data: { id: 1 } });
    const result = await apiReactivosSustancias.create({ reactivoId: 1, sustanciaId: 2, cantidad: 5 });
    expect(mockPost).toHaveBeenCalledWith("/reactivos-sustancias", { reactivoId: 1, sustanciaId: 2, cantidad: 5 });
    expect(result).toEqual({ id: 1 });
  });

  it("update llama PUT", async () => {
    mockPut.mockResolvedValue({ data: {} });
    await apiReactivosSustancias.update(1, { cantidad: 10 });
    expect(mockPut).toHaveBeenCalledWith("/reactivos-sustancias/1", { cantidad: 10 });
  });

  it("delete llama DELETE", async () => {
    mockDelete.mockResolvedValue({ data: undefined });
    await apiReactivosSustancias.delete(1);
    expect(mockDelete).toHaveBeenCalledWith("/reactivos-sustancias/1");
  });
});

describe("apiHistorial", () => {
  it("getByPedido llama GET /historial/pedido/:id", async () => {
    mockGet.mockResolvedValue({ data: [] });
    await apiHistorial.getByPedido(1);
    expect(mockGet).toHaveBeenCalledWith("/historial/pedido/1");
  });
});

describe("apiTareas", () => {
  it("getByPedido llama GET /tareas/pedido/:id", async () => {
    mockGet.mockResolvedValue({ data: [] });
    await apiTareas.getByPedido(1);
    expect(mockGet).toHaveBeenCalledWith("/tareas/pedido/1");
  });

  it("create llama POST /tareas", async () => {
    mockPost.mockResolvedValue({ data: {} });
    await apiTareas.create({ pedidoId: 1, descripcion: "test", tipo: "pre-clase" });
    expect(mockPost).toHaveBeenCalledWith("/tareas", { pedidoId: 1, descripcion: "test", tipo: "pre-clase" });
  });

  it("delete llama DELETE /tareas/:id", async () => {
    mockDelete.mockResolvedValue({ data: {} });
    await apiTareas.delete(1);
    expect(mockDelete).toHaveBeenCalledWith("/tareas/1");
  });

  it("getProgreso llama GET", async () => {
    mockGet.mockResolvedValue({ data: {} });
    await apiTareas.getProgreso(1, "pre-clase");
    expect(mockGet).toHaveBeenCalledWith(expect.stringContaining("/tareas/pedido/1/progreso"));
  });

  it("getProgreso sin tipo", async () => {
    mockGet.mockResolvedValue({ data: {} });
    await apiTareas.getProgreso(1);
    expect(mockGet).toHaveBeenCalledWith("/tareas/pedido/1/progreso");
  });

  it("getById llama GET /tareas/:id", async () => {
    mockGet.mockResolvedValue({ data: {} });
    await apiTareas.getById(1);
    expect(mockGet).toHaveBeenCalledWith("/tareas/1");
  });

  it("createBatch llama POST /tareas/batch", async () => {
    mockPost.mockResolvedValue({ data: [] });
    const result = await apiTareas.createBatch({ pedidoId: 1, descripciones: ["t1", "t2"], tipo: "pre-clase" });
    expect(mockPost).toHaveBeenCalledWith("/tareas/batch", { pedidoId: 1, descripciones: ["t1", "t2"], tipo: "pre-clase" });
    expect(result).toEqual([]);
  });

  it("update llama PATCH /tareas/:id", async () => {
    mockPatch.mockResolvedValue({ data: {} });
    await apiTareas.update(1, { descripcion: "upd" });
    expect(mockPatch).toHaveBeenCalledWith("/tareas/1", { descripcion: "upd" });
  });

  it("updateEstado llama PATCH /tareas/:id/estado", async () => {
    mockPatch.mockResolvedValue({ data: {} });
    await apiTareas.updateEstado(1, "completada");
    expect(mockPatch).toHaveBeenCalledWith("/tareas/1/estado", { estado: "completada" });
  });

  it("updateBatchEstado llama PATCH", async () => {
    mockPatch.mockResolvedValue({ data: {} });
    await apiTareas.updateBatchEstado(1, "completada", "post-clase");
    expect(mockPatch).toHaveBeenCalledWith(
      expect.stringContaining("/tareas/pedido/1/batch-estado"),
      { estado: "completada" }
    );
  });

  it("updateBatchEstado sin tipo", async () => {
    mockPatch.mockResolvedValue({ data: {} });
    await apiTareas.updateBatchEstado(1, "pendiente");
    expect(mockPatch).toHaveBeenCalledWith("/tareas/pedido/1/batch-estado", { estado: "pendiente" });
  });

  it("getByPedido con tipo", async () => {
    mockGet.mockResolvedValue({ data: [] });
    await apiTareas.getByPedido(1, "pre-clase");
    expect(mockGet).toHaveBeenCalledWith("/tareas/pedido/1?tipo=pre-clase");
  });
});

describe("apiReservas", () => {
  it("getByFecha llama GET /reservas/fecha/:fecha", async () => {
    mockGet.mockResolvedValue({ data: [] });
    await apiReservas.getByFecha("2026-06-01");
    expect(mockGet).toHaveBeenCalledWith("/reservas/fecha/2026-06-01");
  });

  it("create llama POST /reservas/crear", async () => {
    mockPost.mockResolvedValue({ data: {} });
    await apiReservas.create({ pedidoId: 1, fecha: "2026-06-01", jornada: "Mañana", laboratorioId: 1 });
    expect(mockPost).toHaveBeenCalledWith("/reservas/crear", expect.objectContaining({ pedidoId: 1 }));
  });

  it("getOcupacion llama GET", async () => {
    mockGet.mockResolvedValue({ data: {} });
    await apiReservas.getOcupacion("2026-06-01");
    expect(mockGet).toHaveBeenCalledWith("/reservas/estadisticas/ocupacion?fecha=2026-06-01");
  });

  it("getByRango llama GET", async () => {
    mockGet.mockResolvedValue({ data: [] });
    await apiReservas.getByRango("2026-06-01", "2026-06-30");
    expect(mockGet).toHaveBeenCalledWith(expect.stringContaining("fechaInicio=2026-06-01"));
    expect(mockGet).toHaveBeenCalledWith(expect.stringContaining("fechaFin=2026-06-30"));
  });

  it("getByPedido llama GET /reservas/pedido/:pedidoId", async () => {
    mockGet.mockResolvedValue({ data: null });
    const result = await apiReservas.getByPedido(1);
    expect(mockGet).toHaveBeenCalledWith("/reservas/pedido/1");
    expect(result).toBeNull();
  });

  it("getAgenda llama GET /reservas/agenda", async () => {
    mockGet.mockResolvedValue({ data: {} });
    await apiReservas.getAgenda();
    expect(mockGet).toHaveBeenCalledWith("/reservas/agenda");
  });

  it("deleteByPedido llama DELETE /reservas/pedido/:pedidoId", async () => {
    mockDelete.mockResolvedValue({ data: {} });
    await apiReservas.deleteByPedido(1);
    expect(mockDelete).toHaveBeenCalledWith("/reservas/pedido/1");
  });
});

describe("apiDisponibilidad", () => {
  it("getLaboratorios construye query correcta", async () => {
    mockGet.mockResolvedValue({ data: { fecha: "", jornada: "", laboratorios: [] } });
    await apiDisponibilidad.getLaboratorios("2026-06-01", "Mañana");
    expect(mockGet).toHaveBeenCalledWith(expect.stringContaining("fecha=2026-06-01"));
  });

  it("getLaboratorios con pedidoId", async () => {
    mockGet.mockResolvedValue({ data: { fecha: "", jornada: "", laboratorios: [] } });
    await apiDisponibilidad.getLaboratorios("2026-06-01", "Mañana", 5);
    expect(mockGet).toHaveBeenCalledWith(expect.stringContaining("pedidoId=5"));
  });

  it("getEquipos llama GET", async () => {
    mockGet.mockResolvedValue({ data: { fecha: "", jornada: "", equipos: [] } });
    await apiDisponibilidad.getEquipos("2026-06-01", "Mañana");
    expect(mockGet).toHaveBeenCalledWith(expect.stringContaining("/reservas/disponibilidad/equipos"));
  });

  it("getEquipos con edificioId", async () => {
    mockGet.mockResolvedValue({ data: { fecha: "", jornada: "", equipos: [] } });
    await apiDisponibilidad.getEquipos("2026-06-01", "Mañana", 3);
    expect(mockGet).toHaveBeenCalledWith(expect.stringContaining("edificioId=3"));
  });

  it("getMateriales llama GET", async () => {
    mockGet.mockResolvedValue({ data: { fecha: "", jornada: "", materiales: [] } });
    await apiDisponibilidad.getMateriales("2026-06-01", "Mañana");
    expect(mockGet).toHaveBeenCalledWith(expect.stringContaining("/reservas/disponibilidad/materiales"));
  });

  it("getReactivos llama GET", async () => {
    mockGet.mockResolvedValue({ data: { fecha: "", jornada: "", reactivos: [] } });
    await apiDisponibilidad.getReactivos("2026-06-01", "Mañana");
    expect(mockGet).toHaveBeenCalledWith(expect.stringContaining("/reservas/disponibilidad/reactivos"));
  });
});

describe("apiActividades", () => {
  it("getAll llama GET /actividades", async () => {
    mockGet.mockResolvedValue({ data: [] });
    await apiActividades.getAll();
    expect(mockGet).toHaveBeenCalledWith("/actividades");
  });

  it("getById llama GET /actividades/:id", async () => {
    mockGet.mockResolvedValue({ data: {} });
    await apiActividades.getById(1);
    expect(mockGet).toHaveBeenCalledWith("/actividades/1");
  });

  it("create llama POST /actividades", async () => {
    mockPost.mockResolvedValue({ data: { id: 1 } });
    const result = await apiActividades.create({ nombre: "A", laboratorioId: 1 });
    expect(mockPost).toHaveBeenCalledWith("/actividades", { nombre: "A", laboratorioId: 1 });
    expect(result).toEqual({ id: 1 });
  });

  it("update llama PUT /actividades/:id", async () => {
    mockPut.mockResolvedValue({ data: {} });
    await apiActividades.update(1, { nombre: "A2" });
    expect(mockPut).toHaveBeenCalledWith("/actividades/1", { nombre: "A2" });
  });

  it("delete llama DELETE /actividades/:id", async () => {
    mockDelete.mockResolvedValue({ data: undefined });
    await apiActividades.delete(1);
    expect(mockDelete).toHaveBeenCalledWith("/actividades/1");
  });

  it("getRecursosPorEdificio llama GET", async () => {
    mockGet.mockResolvedValue({ data: {} });
    await apiActividades.getRecursosPorEdificio(3);
    expect(mockGet).toHaveBeenCalledWith("/actividades/recursos-por-edificio/3");
  });
});

describe("apiUsuarios", () => {
  it("getAll llama GET /usuarios", async () => {
    mockGet.mockResolvedValue({ data: [] });
    await apiUsuarios.getAll();
    expect(mockGet).toHaveBeenCalledWith("/usuarios");
  });

  it("create llama POST /usuarios", async () => {
    mockPost.mockResolvedValue({ data: { id: 1 } });
    const result = await apiUsuarios.create({ email: "a@b.com", nombre: "A", password: "123", rol: "Gestor" });
    expect(mockPost).toHaveBeenCalledWith("/usuarios", { email: "a@b.com", nombre: "A", password: "123", rol: "Gestor" });
    expect(result).toEqual({ id: 1 });
  });

  it("update llama PUT /usuarios/:id", async () => {
    mockPut.mockResolvedValue({ data: {} });
    await apiUsuarios.update(1, { nombre: "A2", activo: true });
    expect(mockPut).toHaveBeenCalledWith("/usuarios/1", { nombre: "A2", activo: true });
  });

  it("updateStatus llama PATCH /usuarios/:id/status", async () => {
    mockPatch.mockResolvedValue({ data: {} });
    await apiUsuarios.updateStatus(1, false);
    expect(mockPatch).toHaveBeenCalledWith("/usuarios/1/status", { activo: false });
  });
});
