import { useEffect, useMemo, useState, useCallback } from "react";
import { apiRecursos, apiStock } from "../services/api";
import type { MovimientoStock, Recurso, TipoMovimientoStock, StockRecurso, EstadisticasMovimientoStockPorRecurso, Edificio } from "../types";
import type { PerEdificioStats } from "../utils/historialStock";
import { sumByTipos } from "../utils/historialStock";

export interface UseHistorialStockResult {
  loading: boolean;
  error: string | null;
  idInvalido: boolean;
  accesoRestringido: boolean;
  recurso: Recurso | null;
  stockRecurso: StockRecurso | null;
  movimientos: MovimientoStock[];
  stockActual: number | null;
  esMaterial: boolean;
  esReactivo: boolean;
  esPermitido: boolean;
  unidad: string;
  resumenPorTipo: Record<TipoMovimientoStock, number>;
  resumenPorTipoFiltrado: Record<TipoMovimientoStock, number> | null;
  totalEntradas: number;
  totalSalidas: number;
  totalMovimientos: number;
  stockReservado: number;
  edificioId: number | undefined;
  setEdificioId: (id: number | undefined) => void;
  edificiosDisponibles: Edificio[];
  estadisticasRecurso: EstadisticasMovimientoStockPorRecurso | null;
  edificioNombreMap: Record<number, string>;
  resumenPorEdificioYTipo: Record<number, Record<TipoMovimientoStock, number>>;
  perEdificioStats: PerEdificioStats[];
}

export function useHistorialStock(id?: string): UseHistorialStockResult {
  const recursoId = Number(id);
  const idValido = Number.isInteger(recursoId) && recursoId > 0;

  const [loading, setLoading] = useState(true);
  const [recurso, setRecurso] = useState<Recurso | null>(null);
  const [stockRecurso, setStockRecurso] = useState<StockRecurso | null>(null);
  const [movimientosGenerales, setMovimientosGenerales] = useState<MovimientoStock[]>([]);
  const [stockActual, setStockActual] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [idInvalido, setIdInvalido] = useState(false);
  const [accesoRestringido, setAccesoRestringido] = useState(false);
  const [edificioId, setEdificioId] = useState<number | undefined>(undefined);
  const [stockData, setStockData] = useState<StockRecurso[]>([]);
  const [estadisticasRecurso, setEstadisticasRecurso] = useState<EstadisticasMovimientoStockPorRecurso | null>(null);

  useEffect(() => {
    let activo = true;

    const cargarDatos = async () => {
      if (!idValido) {
        if (!activo) return;
        setIdInvalido(true);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);
        setIdInvalido(false);
        setAccesoRestringido(false);

        const recursoData = await apiRecursos.getById(recursoId);
        if (!activo) return;

        setRecurso(recursoData);

        const tipoNombre = recursoData.tipo?.nombre?.toLowerCase() ?? "";
        const esTipoPermitido = tipoNombre === "material" || tipoNombre === "reactivo" || tipoNombre === "sustancia_basica";

        if (!esTipoPermitido) {
          setAccesoRestringido(true);
          setLoading(false);
          return;
        }

        const [movimientosData, stockArr, estadisticasArr] = await Promise.all([
          apiStock.getHistorial(recursoId),
          apiStock.getByRecursoId(recursoId),
          apiStock.getEstadisticasPorRecurso(),
        ]) as [MovimientoStock[], StockRecurso[], EstadisticasMovimientoStockPorRecurso[]];

        if (!activo) return;

        setMovimientosGenerales(movimientosData);
        setStockData(stockArr);

        const totalStock = Array.isArray(stockArr)
          ? stockArr.reduce((acc, s) => acc + Number(s?.cantidadActual ?? 0), 0)
          : 0;
        const stockConUbicacionUnica = Array.isArray(stockArr)
          && stockArr.length > 0
          && new Set(stockArr.map((s) => s.edificio?.id).filter((id): id is number => typeof id === "number")).size === 1
          ? stockArr[0]
          : null;
        setStockRecurso(stockConUbicacionUnica);
        setStockActual(totalStock);

        const estadistica = Array.isArray(estadisticasArr)
          ? estadisticasArr.find((e) => e.recursoId === recursoId) ?? null
          : null;
        setEstadisticasRecurso(estadistica);

      } catch (err) {
        if (!activo) return;
        setError(err instanceof Error ? err.message : "Error al cargar el historial de stock.");
      } finally {
        if (activo) {
          setLoading(false);
        }
      }
    };

    void cargarDatos();

    return () => {
      activo = false;
    };
  }, [id, idValido, recursoId]);

  const edificiosDisponibles: Edificio[] = useMemo(() => {
    return stockData
      .filter((s) => s.edificio?.id && s.edificio?.nombre)
      .map((s) => ({
        id: s.edificio!.id,
        nombre: s.edificio!.nombre,
        ubicacion: "",
      }));
  }, [stockData]);

  const edificioNombreMap: Record<number, string> = useMemo(() => {
    const map: Record<number, string> = {};
    for (const ed of edificiosDisponibles) {
      map[ed.id] = ed.nombre;
    }
    for (const m of movimientosGenerales) {
      if (m.edificioId !== undefined && !map[m.edificioId]) {
        map[m.edificioId] = `Edificio ${m.edificioId}`;
      }
    }
    return map;
  }, [edificiosDisponibles, movimientosGenerales]);

  const movimientos = useMemo(() => {
    if (edificioId === undefined) return movimientosGenerales;
    return movimientosGenerales.filter((m) => m.edificioId === edificioId);
  }, [movimientosGenerales, edificioId]);

  const resumenPorTipo = useMemo(() => sumByTipos(movimientosGenerales), [movimientosGenerales]);

  const resumenPorTipoFiltrado = useMemo(() => {
    if (edificioId === undefined) return null;
    return sumByTipos(movimientos);
  }, [movimientos, edificioId]);

  const resumenPorEdificioYTipo = useMemo(() => {
    const map: Record<number, Record<TipoMovimientoStock, number>> = {};
    for (const m of movimientosGenerales) {
      if (m.edificioId === undefined) continue;
      if (!map[m.edificioId]) {
        map[m.edificioId] = { ingreso: 0, en_uso: 0, desecho: 0, rotura: 0, expirado: 0 };
      }
      if (m.tipo in map[m.edificioId]) {
        map[m.edificioId][m.tipo] += Number(m.cantidad);
      }
    }
    return map;
  }, [movimientosGenerales]);

  const totalEntradas = resumenPorTipo.ingreso;
  const totalSalidasTipos = ["desecho", "rotura", "expirado"] as TipoMovimientoStock[];
  const totalSalidasValor = totalSalidasTipos.reduce((acumulado, tipo) => acumulado + resumenPorTipo[tipo], 0);
  const stockReservado = resumenPorTipo.en_uso;

  const perEdificioStats: PerEdificioStats[] = useMemo(() => {
    return stockData
      .filter((s) => s.edificio?.id)
      .map((s) => {
        const edId = s.edificio!.id;
        const movs = resumenPorEdificioYTipo[edId] ?? { ingreso: 0, en_uso: 0, desecho: 0, rotura: 0, expirado: 0 };
        const totalSalidasEdificio = (["desecho", "rotura", "expirado"] as TipoMovimientoStock[]).reduce(
          (acc, tipo) => acc + movs[tipo], 0
        );
        const totalMovimientosEdificio = movimientosGenerales.filter((m) => m.edificioId === edId).length;
        return {
          edificioId: edId,
          nombre: s.edificio!.nombre ?? `Edificio ${edId}`,
          stockActual: Number(s.cantidadActual),
          totalEntradas: movs.ingreso,
          totalSalidas: totalSalidasEdificio,
          totalMovimientos: totalMovimientosEdificio,
        };
      })
      .sort((a, b) => a.nombre.localeCompare(b.nombre));
  }, [stockData, resumenPorEdificioYTipo, movimientosGenerales]);

  const handleSetEdificioId = useCallback((id: number | undefined) => {
    if (id !== undefined && stockData.length > 0) {
      const edificioIdsDisponibles = new Set(stockData.map((s) => s.edificio?.id).filter((id): id is number => typeof id === "number"));
      if (!edificioIdsDisponibles.has(id)) return;
    }
    setEdificioId(id);
  }, [stockData]);

  const tipoNombre = recurso?.tipo?.nombre?.toLowerCase() ?? "";
  const esMaterial = tipoNombre === "material";
  const esReactivo = tipoNombre === "reactivo";
  const esSustanciaBasica = tipoNombre === "sustancia_basica";
  const esPermitido = esMaterial || esReactivo || esSustanciaBasica;
  const unidad = recurso?.unidad?.trim() || "unidades";

  return {
    loading,
    error,
    idInvalido,
    accesoRestringido,
    recurso,
    movimientos,
    stockActual,
    stockRecurso,
    esMaterial,
    esReactivo,
    esPermitido,
    unidad,
    resumenPorTipo,
    resumenPorTipoFiltrado,
    totalEntradas,
    totalSalidas: totalSalidasValor,
    totalMovimientos: movimientos.length,
    stockReservado,
    edificioId,
    setEdificioId: handleSetEdificioId,
    edificiosDisponibles,
    estadisticasRecurso,
    edificioNombreMap,
    resumenPorEdificioYTipo,
    perEdificioStats,
  };
}
