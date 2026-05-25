import { useEffect, useMemo, useState } from "react";
import { addDays, addWeeks, format, startOfWeek, subWeeks } from "date-fns";
import { es } from "date-fns/locale";
import { apiPedidos, apiReservas, type PedidoResponse } from "../services/api";
import type { ReservaResponse } from "../types";

export function useCalendarioReservas() {
  const [currentWeek, setCurrentWeek] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [pedidosPorFecha, setPedidosPorFecha] = useState<Record<string, PedidoResponse[]>>({});
  const [loadingFechas, setLoadingFechas] = useState<Record<string, boolean>>({});
  const [reservasDelDia, setReservasDelDia] = useState<ReservaResponse[]>([]);
  const [cargandoReservas, setCargandoReservas] = useState(false);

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
      let t: ReturnType<typeof setTimeout> | null = null;
      t = setTimeout(() => setReservasDelDia([]), 0);
      return () => { if (t) clearTimeout(t); };
    }

    const fetchReservas = async () => {
      setCargandoReservas(true);
      const fechaStr = format(selectedDate, "yyyy-MM-dd");
      try {
        const reservas = await apiReservas.getByFecha(fechaStr);
        setReservasDelDia(reservas);
      } catch (err) {
        console.error(`Error fetching reservas for ${fechaStr}:`, err);
        setReservasDelDia([]);
      } finally {
        setCargandoReservas(false);
      }
    };

    fetchReservas();
  }, [selectedDate]);

  const reservasList = useMemo(() => (selectedDate ? reservasDelDia : []), [reservasDelDia, selectedDate]);
  const isLoading = Object.keys(loadingFechas).length > 0;

  return {
    currentWeek,
    setCurrentWeek,
    currentMonthName,
    weekDays,
    selectedDate,
    setSelectedDate,
    pedidosPorFecha,
    loadingFechas,
    reservasList,
    cargandoReservas,
    isLoading,
    goToPreviousWeek: () => setCurrentWeek((week) => subWeeks(week, 1)),
    goToNextWeek: () => setCurrentWeek((week) => addWeeks(week, 1)),
  };
}
