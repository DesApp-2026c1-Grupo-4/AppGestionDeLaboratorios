import { describe, expect, it } from "vitest";
import {
  toLocalRecurso,
  toLocalEquipo,
  toLocalLaboratorio,
  toLocalStock,
} from "../../utils/transformaciones";

describe("toLocalRecurso", () => {
  it("mapea todos los campos incluyendo tipo anidado", () => {
    const result = toLocalRecurso({
      id: 1,
      nombre: "Alcohol",
      tipo: { id: 2, nombre: "reactivo" },
      unidad: "litro",
      requierePreparacion: true,
      esReutilizable: false,
    } as any);

    expect(result).toEqual({
      id: 1,
      nombre: "Alcohol",
      tipo_id: 2,
      tipo_nombre: "reactivo",
      unidad: "litro",
      requiere_preparacion: true,
      es_reutilizable: false,
    });
  });

  it("usa valores por defecto cuando faltan campos", () => {
    const result = toLocalRecurso({
      id: 2,
      nombre: "Genérico",
    } as any);

    expect(result.unidad).toBe("unidades");
    expect(result.requiere_preparacion).toBe(false);
    expect(result.es_reutilizable).toBe(false);
    expect(result.tipo_id).toBe(0);
    expect(result.tipo_nombre).toBe("");
  });

  it("soporta snake_case campos de backend antiguo", () => {
    const result = toLocalRecurso({
      id: 3,
      nombre: "Viejo",
      requiere_preparacion: true,
      esReutilizable: true,
    } as any);

    expect(result.requiere_preparacion).toBe(true);
    expect(result.es_reutilizable).toBe(true);
  });

  it("requierePreparacion (camelCase) tiene prioridad sobre snake_case", () => {
    const result = toLocalRecurso({
      id: 4,
      nombre: "Test",
      requierePreparacion: false,
      requiere_preparacion: true,
    } as any);

    expect(result.requiere_preparacion).toBe(false);
  });
});

describe("toLocalEquipo", () => {
  it("mapea todos los campos incluyendo objetos anidados", () => {
    const result = toLocalEquipo({
      id: 10,
      recurso: { id: 5 },
      estado: "disponible",
      laboratorio: { id: 3 },
      esMovible: true,
      cantidadUsos: 8,
    } as any);

    expect(result).toEqual({
      id: 10,
      recurso_id: 5,
      estado: "disponible",
      laboratorio_id: 3,
      es_movible: true,
      cantidad_usos: 8,
    });
  });

  it("usa 0 cuando falta objeto anidado", () => {
    const result = toLocalEquipo({
      id: 11,
      estado: "mantenimiento",
      esMovible: false,
    } as any);

    expect(result.recurso_id).toBe(0);
    expect(result.laboratorio_id).toBe(0);
  });

  it("usa 10 como cantidad_usos por defecto cuando faltan ambos campos", () => {
    const result = toLocalEquipo({
      id: 12,
      estado: "disponible",
      esMovible: false,
    } as any);

    expect(result.cantidad_usos).toBe(10);
  });

  it("usosRestantes se usa cuando falta cantidadUsos", () => {
    const result = toLocalEquipo({
      id: 13,
      estado: "disponible",
      esMovible: true,
      usosRestantes: 5,
    } as any);

    expect(result.cantidad_usos).toBe(5);
  });
});

describe("toLocalLaboratorio", () => {
  it("mapea todos los campos incluyendo edificio anidado", () => {
    const result = toLocalLaboratorio({
      id: 1,
      nombre: "Lab A",
      capacidad: 30,
      edificio: { id: 2, nombre: "Edificio Central", ubicacion: "PB" },
    } as any);

    expect(result).toEqual({
      id: 1,
      nombre: "Lab A",
      capacidad: 30,
      edificio_id: 2,
    });
  });

  it("usa 0 cuando falta edificio anidado", () => {
    const result = toLocalLaboratorio({
      id: 2,
      nombre: "Lab B",
      capacidad: 20,
    } as any);

    expect(result.edificio_id).toBe(0);
  });
});

describe("toLocalStock", () => {
  it("mapea stock simple sin edificio", () => {
    const result = toLocalStock({
      recursoId: 1,
      cantidadActual: 50,
    } as any);

    expect(result).toEqual({
      recurso_id: 1,
      cantidad_actual: 50,
      edificio: null,
      esDerivado: false,
      sustancias: undefined,
    });
  });

  it("mapea stock con edificio", () => {
    const result = toLocalStock({
      recursoId: 2,
      cantidadActual: 30,
      edificio: { id: 1, nombre: "Central" },
    } as any);

    expect(result.edificio).toEqual({ id: 1, nombre: "Central" });
  });

  it("mapea stock derivado con sustancias", () => {
    const result = toLocalStock({
      recursoId: 3,
      cantidadActual: 10,
      esDerivado: true,
      sustancias: [
        { sustanciaId: 10, nombre: "Agua", cantidadPorUnidad: 2, stockActual: 50 },
      ],
    } as any);

    expect(result.esDerivado).toBe(true);
    expect(result.sustancias).toHaveLength(1);
    expect(result.sustancias![0].nombre).toBe("Agua");
  });
});
