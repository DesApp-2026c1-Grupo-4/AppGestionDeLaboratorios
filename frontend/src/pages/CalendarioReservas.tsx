import { useLayoutEffect, useEffect, useState, useRef, type MouseEvent } from "react";
import { format, isSameDay } from "date-fns";
import { useNavigate } from "react-router-dom";
import { Box, LinearProgress, Stack } from "@mui/material";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { es } from "date-fns/locale";
import { apiPedidos, type PedidoResponse } from "../services/api";
import { AgendaDetalle } from "../components/CalendarioReservas/AgendaDetalle";
import { CalendarioHeader } from "../components/CalendarioReservas/CalendarioHeader";
import { DetalleReservaDialog } from "../components/CalendarioReservas/DetalleReservaDialog";
import { DiaCalendarioCard } from "../components/CalendarioReservas/DiaCalendarioCard";
import type { CalendarioReservaItem } from "../components/CalendarioReservas/types";
import { useCalendarioReservas } from "../hooks/useCalendarioReservas";

const FECHA_KEY = "calendario_fecha";

export function CalendarioReservas() {
  const navigate = useNavigate();
  const [selectedDate, setSelectedDate] = useState<Date | null>(() => {
    try {
      const stored = localStorage.getItem(FECHA_KEY);
      return stored ? new Date(stored) : null;
    } catch {
      return null;
    }
  });
  const [scrollRequest, setScrollRequest] = useState<{ dateKey: string; mode: "center" | "end" } | null>(null);
  const dayCardRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const {
    currentMonthName,
    weekDays,
    pedidosPorFecha,
    loadingFechas,
    reservasList,
    cargandoReservas,
    ocupacionDelDia,
    cargandoOcupacion,
    isLoading,
    goToPreviousWeek,
    goToNextWeek,
  } = useCalendarioReservas(selectedDate);

  useEffect(() => {
    if (selectedDate) {
      localStorage.setItem(FECHA_KEY, selectedDate.toISOString());
    } else {
      localStorage.removeItem(FECHA_KEY);
    }
  }, [selectedDate]);

  const [selectedReserva, setSelectedReserva] = useState<CalendarioReservaItem | null>(null);
  const [openDetail, setOpenDetail] = useState(false);

  // drag-to-scroll refs
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const isDown = useRef(false);
  const startX = useRef(0);
  const scrollLeft = useRef(0);

  const handleMouseDown = (e: MouseEvent<HTMLDivElement>) => {
    const el = scrollRef.current;
    if (!el) return;
    if (e.button !== 0) return;
    isDown.current = true;
    startX.current = e.pageX - el.offsetLeft;
    scrollLeft.current = el.scrollLeft;
    el.style.cursor = "grabbing";
    e.preventDefault();
  };

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = scrollRef.current;
    if (!el || !isDown.current) return;
    e.preventDefault();
    const x = e.pageX - el.offsetLeft;
    const walk = x - startX.current;
    el.scrollLeft = scrollLeft.current - walk;
  };

  const handleMouseUp = () => {
    const el = scrollRef.current;
    if (!el) return;
    isDown.current = false;
    el.style.cursor = "grab";
  };

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const onTouchStart = (e: globalThis.TouchEvent) => {
      const touch = e.touches?.[0];
      if (!touch) return;
      isDown.current = true;
      startX.current = touch.pageX - el.offsetLeft;
      scrollLeft.current = el.scrollLeft;
    };

    const onTouchMove = (e: globalThis.TouchEvent) => {
      const touch = e.touches?.[0];
      if (!touch || !isDown.current) return;
      e.preventDefault();
      const x = touch.pageX - el.offsetLeft;
      const walk = x - startX.current;
      el.scrollLeft = scrollLeft.current - walk;
    };

    const onTouchEnd = () => {
      isDown.current = false;
    };

    el.addEventListener("touchstart", onTouchStart, { passive: true });
    el.addEventListener("touchmove", onTouchMove, { passive: false });
    el.addEventListener("touchend", onTouchEnd, { passive: true });

    return () => {
      el.removeEventListener("touchstart", onTouchStart);
      el.removeEventListener("touchmove", onTouchMove);
      el.removeEventListener("touchend", onTouchEnd);
    };
  }, []);

  const getDetalleId = (item: CalendarioReservaItem): number => {
    return "pedidoId" in item && !("estado" in item) ? item.pedidoId : item.id;
  };

  const handleOpenDetallePedido = (pedido: PedidoResponse, day: Date) => {
    const isSameDaySelected = selectedDate && isSameDay(day, selectedDate);

    if (isSameDaySelected) {
      setSelectedReserva(pedido);
      setOpenDetail(true);
      return;
    }

    setSelectedDate(day);
  };

  const handleOpenDetalleReserva = (reserva: CalendarioReservaItem) => {
    setSelectedReserva(reserva);
    setOpenDetail(true);
  };

  const handleCloseDetail = () => {
    setOpenDetail(false);
    setSelectedReserva(null);
  };

  const handleGoToDetalle = (item: CalendarioReservaItem) => {
    handleCloseDetail();
    navigate(`/pedidos/${getDetalleId(item)}`);
  };

  const handleGoToEvaluacion = (item: CalendarioReservaItem) => {
    handleCloseDetail();
    navigate(`/pedidos/${getDetalleId(item)}/evaluacion`);
  };

  const handleUpdatePendienteAEvaluacion = async (item: PedidoResponse) => {
    await apiPedidos.updateEstado(item.id, "En Curso");
  };

  const handleSelectDateFromPicker = (date: Date | null) => {
    if (date) {
      setScrollRequest({
        dateKey: format(date, "yyyy-MM-dd"),
        mode: date.getDay() === 5 || date.getDay() === 6 ? "end" : "center",
      });
    } else {
      setScrollRequest(null);
    }
    setSelectedDate(date);
  };

  const handleSelectDateFromCard = (day: Date) => {
    setScrollRequest(null);
    setSelectedDate(day);
  };

  useLayoutEffect(() => {
    if (!selectedDate || !scrollRequest || scrollRequest.dateKey !== format(selectedDate, "yyyy-MM-dd") || isLoading) return;

    const isSelectedDateVisible = weekDays.some((day) => isSameDay(day, selectedDate));

    if (!isSelectedDateVisible) {
      return;
    }

    const selectedCard = dayCardRefs.current[format(selectedDate, "yyyy-MM-dd")];

    let innerFrameId = 0;
    const outerFrameId = requestAnimationFrame(() => {
      innerFrameId = requestAnimationFrame(() => {
        const scrollContainer = scrollRef.current;

        if (scrollRequest.mode === "end" && scrollContainer) {
          scrollContainer.scrollTo({ left: scrollContainer.scrollWidth, behavior: "smooth" });
          setScrollRequest(null);
          return;
        }

        if (selectedCard) {
          selectedCard.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
          setScrollRequest(null);
        }
      });
    });

    return () => {
      cancelAnimationFrame(outerFrameId);
      cancelAnimationFrame(innerFrameId);
    };
  }, [selectedDate, weekDays, scrollRequest, isLoading]);

  if (isLoading) {
    return (
      <Box sx={{ minHeight: "100vh", display: "flex", justifyContent: "center", alignItems: "center" }}>
        <LinearProgress sx={{ width: "100%", maxWidth: 480 }} />
      </Box>
    );
  }

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={es}>
      <Box sx={{ minHeight: "100vh", bgcolor: "background.default" }}>
        <CalendarioHeader
          currentMonthName={currentMonthName}
          selectedDate={selectedDate}
          onSelectDate={handleSelectDateFromPicker}
          onPreviousWeek={goToPreviousWeek}
          onNextWeek={goToNextWeek}
        />

        <Box sx={{ px: { xs: 2, sm: 3, lg: 4 }, py: 4 }}>
          <Box
            ref={scrollRef}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            sx={{ overflowX: "auto", overflowY: "hidden", pb: 2 }}
            style={{ cursor: "grab" }}
          >
            <Stack direction="row" spacing={2} sx={{ minWidth: { xs: 280, sm: "max-content" }, width: "100%" }}>
              {weekDays.map((day) => {
                const fechaFormatted = format(day, "yyyy-MM-dd");
                const isDayLoading = loadingFechas[fechaFormatted] ?? false;
                const pedidosDelDia = pedidosPorFecha[fechaFormatted] || [];
                const isSelected = selectedDate ? isSameDay(day, selectedDate) : false;

                return (
                  <DiaCalendarioCard
                    key={day.toString()}
                    ref={(node) => {
                      dayCardRefs.current[fechaFormatted] = node;
                    }}
                    day={day}
                    isSelected={isSelected}
                    isLoading={isDayLoading}
                    pedidosDelDia={pedidosDelDia}
                    onSelectDay={handleSelectDateFromCard}
                    onOpenDetalle={handleOpenDetallePedido}
                    onGoToEvaluacion={handleGoToEvaluacion}
                    onGoToDetalle={handleGoToDetalle}
                    onUpdatePendienteAEvaluacion={handleUpdatePendienteAEvaluacion}
                  />
                );
              })}
            </Stack>
          </Box>
        </Box>

        <AgendaDetalle
          selectedDate={selectedDate}
          reservasList={reservasList}
          cargandoReservas={cargandoReservas}
          ocupacionDelDia={ocupacionDelDia}
          cargandoOcupacion={cargandoOcupacion}
          onOpenDetalleReserva={handleOpenDetalleReserva}
        />

        <DetalleReservaDialog
          open={openDetail}
          selectedReserva={selectedReserva}
          onClose={handleCloseDetail}
          onGoToDetalle={handleGoToDetalle}
          onGoToEvaluacion={handleGoToEvaluacion}
          onUpdatePendienteAEvaluacion={handleUpdatePendienteAEvaluacion}
        />
      </Box>
    </LocalizationProvider>
  );
}
