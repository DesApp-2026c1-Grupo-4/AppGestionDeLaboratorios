import { useEffect, useMemo, useRef, useState } from "react";
import { addDays, addWeeks, format, isSameWeek, startOfWeek, subWeeks } from "date-fns";
import { es } from "date-fns/locale";
import { apiPedidos, apiReservas, type PedidoResponse } from "../services/api";
import type { OcupacionFechaResponse, ReservaResponse } from "../types";

const SEMANA_KEY = "calendario_semana";

function loadDate(key: string, fallback: () => Date): Date {
  try {
    const stored = localStorage.getItem(key);
    return stored ? new Date(stored) : fallback();
  } catch {
    return fallback();
  }
}

export function useCalendarioReservas(selectedDate: Date | null) {
  const [currentWeek, setCurrentWeek] = useState(() => loadDate(SEMANA_KEY, () => new Date()));
  const [pedidosPorFecha, setPedidosPorFecha] = useState<Record<string, PedidoResponse[]>>({});
  const [loadingFechas, setLoadingFechas] = useState<Record<string, boolean>>({});
  const [reservasPorFecha, setReservasPorFecha] = useState<Record<string, ReservaResponse[]>>({});
  const [cargandoReservas, setCargandoReservas] = useState(false);
  const [ocupacionesPorFecha, setOcupacionesPorFecha] = useState<Record<string, OcupacionFechaResponse | null>>({});
  const [cargandoOcupacion, setCargandoOcupacion] = useState(false);
  const currentWeekRef = useRef(currentWeek);

  useEffect(() => {
    currentWeekRef.current = currentWeek;
    localStorage.setItem(SEMANA_KEY, currentWeek.toISOString());
  }, [currentWeek]);

  useEffect(() => {
    if (!selectedDate) return;
    if (!isSameWeek(selectedDate, currentWeekRef.current, { weekStartsOn: 1 })) {
      setCurrentWeek(selectedDate);
    }
  }, [selectedDate]);

  const currentMonthName = useMemo(() => format(currentWeek, "MMMM yyyy", { locale: es }), [currentWeek]);

  const startDate = useMemo(() => startOfWeek(currentWeek, { weekStartsOn: 1 }), [currentWeek]);

  const weekDays = useMemo(
    () => Array.from({ length: 6 }, (_, index) => addDays(startDate, index)),
    [startDate]
  );

  // Fetch pedidos por fecha al cambiar la semana
  useEffect(() => {
    const fetchPedidosForDates = async () => {
      const newLoadingFechas: Record<string, boolean> = {};
      const newPedidos: Record<string, PedidoResponse[]> = {};

      for (const day of weekDays) {
        const fechaStr = format(day, "yyyy-MM-dd");
        newLoadingFechas[fechaStr] = true;
      }

      setLoadingFechas((prev) => ({ ...prev, ...newLoadingFechas }));

      await Promise.all(
        weekDays.map(async (day) => {
          const fechaStr = format(day, "yyyy-MM-dd");
          try {
            const response = await apiPedidos.getAll({ limit: 100, fecha: fechaStr });
            newPedidos[fechaStr] = response.data.filter(
              (pedido) =>
                pedido.estado === "Aceptado" ||
                pedido.estado === "En Curso" ||
                pedido.estado === "Pendiente" ||
                pedido.estado === "Rechazado"
            );
          } catch (err) {
            console.error(`Error fetching pedidos for ${fechaStr}:`, err);
            newPedidos[fechaStr] = [];
          }
        })
      );

      setLoadingFechas((prev) => {
        const updated = { ...prev };
        Object.keys(newLoadingFechas).forEach((key) => delete updated[key]);
        return updated;
      });
      setPedidosPorFecha((prev) => ({ ...prev, ...newPedidos }));
    };

    fetchPedidosForDates();
  }, [weekDays]);

  // Fetch reservas y ocupacion de TODA la semana al cambiar la semana
  useEffect(() => {
    const fetchReservasSemana = async () => {
      const fechaInicio = format(weekDays[0], "yyyy-MM-dd");
      const fechaFin = format(weekDays[weekDays.length - 1], "yyyy-MM-dd");

      setCargandoReservas(true);
      setCargandoOcupacion(true);

      try {
        const [reservasRango, ...ocupaciones] = await Promise.all([
          apiReservas.getByRango(fechaInicio, fechaFin),
          ...weekDays.map((day) =>
            apiReservas.getOcupacion(format(day, "yyyy-MM-dd")).catch((err) => {
              console.error(`Error fetching ocupacion for ${format(day, "yyyy-MM-dd")}:`, err);
              return null as OcupacionFechaResponse | null;
            })
          ),
        ]);

        const newReservas: Record<string, ReservaResponse[]> = {};
        const newOcupaciones: Record<string, OcupacionFechaResponse | null> = {};

        for (const day of weekDays) {
          const fechaStr = format(day, "yyyy-MM-dd");
          newReservas[fechaStr] = reservasRango.filter((r) => r.fecha === fechaStr);
        }

        ocupaciones.forEach((ocupacion, index) => {
          const fechaStr = format(weekDays[index], "yyyy-MM-dd");
          newOcupaciones[fechaStr] = ocupacion;
        });

        setReservasPorFecha(newReservas);
        setOcupacionesPorFecha(newOcupaciones);
      } catch (err) {
        console.error("Error fetching reservas for week:", err);
      } finally {
        setCargandoReservas(false);
        setCargandoOcupacion(false);
      }
    };

    fetchReservasSemana();
  }, [weekDays]);

  const selectedDateKey = selectedDate ? format(selectedDate, "yyyy-MM-dd") : null;
  const reservasList = useMemo(() => {
    if (!selectedDateKey) return [];
    return reservasPorFecha[selectedDateKey] ?? [];
  }, [reservasPorFecha, selectedDateKey]);

  const ocupacionDelDia = useMemo(() => {
    if (!selectedDateKey) return null;
    return ocupacionesPorFecha[selectedDateKey] ?? null;
  }, [ocupacionesPorFecha, selectedDateKey]);

  const isLoading = Object.keys(loadingFechas).length > 0;

  return {
    currentWeek,
    setCurrentWeek,
    currentMonthName,
    weekDays,
    pedidosPorFecha,
    loadingFechas,
    reservasList,
    cargandoReservas,
    ocupacionDelDia,
    cargandoOcupacion,
    isLoading,
    goToPreviousWeek: () => setCurrentWeek((week) => subWeeks(week, 1)),
    goToNextWeek: () => setCurrentWeek((week) => addWeeks(week, 1)),
  };
}
