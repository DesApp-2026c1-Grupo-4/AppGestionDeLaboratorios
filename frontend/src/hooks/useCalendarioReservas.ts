import { useEffect, useMemo, useRef, useState } from "react";
import { addDays, addWeeks, format, isSameWeek, startOfWeek, subWeeks } from "date-fns";
import { es } from "date-fns/locale";
import { apiPedidos, apiReservas, type PedidoResponse } from "../services/api";
import type { OcupacionFechaResponse, ReservaResponse } from "../types";

export function useCalendarioReservas(selectedDate: Date | null) {
  const [currentWeek, setCurrentWeek] = useState(new Date());
  const [pedidosPorFecha, setPedidosPorFecha] = useState<Record<string, PedidoResponse[]>>({});
  const [loadingFechas, setLoadingFechas] = useState<Record<string, boolean>>({});
  const [reservasDelDia, setReservasDelDia] = useState<ReservaResponse[]>([]);
  const [cargandoReservas, setCargandoReservas] = useState(false);
  const [ocupacionDelDia, setOcupacionDelDia] = useState<OcupacionFechaResponse | null>(null);
  const [cargandoOcupacion, setCargandoOcupacion] = useState(false);
  const currentWeekRef = useRef(currentWeek);

  useEffect(() => {
    currentWeekRef.current = currentWeek;
  }, [currentWeek]);

  const currentMonthName = useMemo(() => format(currentWeek, "MMMM yyyy", { locale: es }), [currentWeek]);

  const startDate = useMemo(() => startOfWeek(currentWeek, { weekStartsOn: 1 }), [currentWeek]);

  const weekDays = useMemo(
    () => Array.from({ length: 6 }, (_, index) => addDays(startDate, index)),
    [startDate]
  );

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

  useEffect(() => {
    if (!selectedDate) {
      return;
    }

    if (!isSameWeek(selectedDate, currentWeekRef.current, { weekStartsOn: 1 })) {
      setCurrentWeek(selectedDate);
    }

    const fetchReservas = async () => {
      setCargandoReservas(true);
      setCargandoOcupacion(true);
      const fechaStr = format(selectedDate, "yyyy-MM-dd");
      try {
        const [reservasResult, ocupacionResult] = await Promise.allSettled([
          apiReservas.getByFecha(fechaStr),
          apiReservas.getOcupacion(fechaStr),
        ]);

        if (reservasResult.status === "fulfilled") {
          setReservasDelDia(reservasResult.value);
        } else {
          console.error(`Error fetching reservas for ${fechaStr}:`, reservasResult.reason);
          setReservasDelDia([]);
        }

        if (ocupacionResult.status === "fulfilled") {
          setOcupacionDelDia(ocupacionResult.value);
        } else {
          console.error(`Error fetching ocupacion for ${fechaStr}:`, ocupacionResult.reason);
          setOcupacionDelDia(null);
        }
      } finally {
        setCargandoReservas(false);
        setCargandoOcupacion(false);
      }
    };

    fetchReservas();
  }, [selectedDate]);

  const reservasList = useMemo(() => (selectedDate ? reservasDelDia : []), [reservasDelDia, selectedDate]);
  const ocupacionActual = selectedDate ? ocupacionDelDia : null;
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
    ocupacionDelDia: ocupacionActual,
    cargandoOcupacion,
    isLoading,
    goToPreviousWeek: () => setCurrentWeek((week) => subWeeks(week, 1)),
    goToNextWeek: () => setCurrentWeek((week) => addWeeks(week, 1)),
  };
}
