import { useEffect, useMemo, useState } from "react";
import { apiRecursos, apiStock } from "../services/api";
import type { MovimientoStock, Recurso, TipoMovimientoStock, StockRecurso } from "../types";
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
  totalEntradas: number;
  totalSalidas: number;
  totalMovimientos: number;
}

export function useHistorialStock(id?: string): UseHistorialStockResult {
  const recursoId = Number(id);
  const idValido = Number.isInteger(recursoId) && recursoId > 0;

  const [loading, setLoading] = useState(true);
  const [recurso, setRecurso] = useState<Recurso | null>(null);
  const [stockRecurso, setStockRecurso] = useState<StockRecurso | null>(null);
  const [movimientos, setMovimientos] = useState<MovimientoStock[]>([]);
  const [stockActual, setStockActual] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [idInvalido, setIdInvalido] = useState(false);
  const [accesoRestringido, setAccesoRestringido] = useState(false);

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
        setRecurso(null);
        setStockRecurso(null);
        setMovimientos([]);
        setStockActual(null);

        const recursoData = await apiRecursos.getById(recursoId);
        if (!activo) return;

        setRecurso(recursoData);

        const tipoNombre = recursoData.tipo?.nombre?.toLowerCase() ?? "";
        const esMaterialOReactivo = tipoNombre === "material" || tipoNombre === "reactivo";

        if (!esMaterialOReactivo) {
          setAccesoRestringido(true);
          return;
        }

        const [movimientosData, stockData] = await Promise.all([
          apiStock.getHistorial(recursoId),
          apiStock.getByRecursoId(recursoId),
        ]) as [MovimientoStock[], StockRecurso[]];

        if (!activo) return;

        setMovimientos(movimientosData);
        const totalStock = Array.isArray(stockData)
          ? stockData.reduce((acc, s: StockRecurso) => acc + (s?.cantidadActual ?? 0), 0)
          : 0;
        const stockConUbicacionUnica = Array.isArray(stockData)
          && stockData.length > 0
          && new Set(stockData.map((stock) => stock.edificio?.id).filter((id): id is number => typeof id === "number")).size === 1
          ? stockData[0]
          : null;
        setStockRecurso(stockConUbicacionUnica);
        setStockActual(totalStock);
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

  const tipoNombre = recurso?.tipo?.nombre?.toLowerCase() ?? "";
  const esMaterial = tipoNombre === "material";
  const esReactivo = tipoNombre === "reactivo";
  const esPermitido = esMaterial || esReactivo;
  const unidad = recurso?.unidad?.trim() || "unidades";

  const resumenPorTipo = useMemo(() => sumByTipos(movimientos), [movimientos]);
  const totalEntradas = resumenPorTipo.ingreso;
  const totalSalidas = ["en_uso", "desecho", "rotura", "expirado"] as TipoMovimientoStock[];
  const totalSalidasValor = totalSalidas.reduce((acumulado, tipo) => acumulado + resumenPorTipo[tipo], 0);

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
    totalEntradas,
    totalSalidas: totalSalidasValor,
    totalMovimientos: movimientos.length,
  };
}
