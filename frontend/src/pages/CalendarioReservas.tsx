import { useState, useRef, type MouseEvent, type TouchEvent, type WheelEvent } from "react";
import { format, isSameDay } from "date-fns";
import { useNavigate } from "react-router-dom";
import { Box, Container, LinearProgress, Stack } from "@mui/material";
import { apiPedidos, type PedidoResponse } from "../services/api";
import { AgendaDetalle } from "../components/CalendarioReservas/AgendaDetalle";
import { CalendarioHeader } from "../components/CalendarioReservas/CalendarioHeader";
import { DetalleReservaDialog } from "../components/CalendarioReservas/DetalleReservaDialog";
import { DiaCalendarioCard } from "../components/CalendarioReservas/DiaCalendarioCard";
import type { CalendarioReservaItem } from "../components/CalendarioReservas/types";
import { useCalendarioReservas } from "../hooks/useCalendarioReservas";

export function CalendarioReservas() {
  const navigate = useNavigate();
  const {
    currentMonthName,
    weekDays,
    selectedDate,
    setSelectedDate,
    pedidosPorFecha,
    loadingFechas,
    reservasList,
    cargandoReservas,
    isLoading,
    goToPreviousWeek,
    goToNextWeek,
  } = useCalendarioReservas();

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
    // only left button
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

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    const touch = e.touches?.[0];
    const el = scrollRef.current;
    if (!el || !touch) return;
    isDown.current = true;
    startX.current = touch.pageX - el.offsetLeft;
    scrollLeft.current = el.scrollLeft;
  };

  const handleTouchMove = (e: TouchEvent<HTMLDivElement>) => {
    const touch = e.touches?.[0];
    const el = scrollRef.current;
    if (!el || !touch || !isDown.current) return;
    e.preventDefault();
    const x = touch.pageX - el.offsetLeft;
    const walk = x - startX.current;
    el.scrollLeft = scrollLeft.current - walk;
  };

  const handleTouchEnd = () => {
    isDown.current = false;
  };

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

  if (isLoading) {
    return (
      <Box sx={{ minHeight: "100vh", display: "flex", justifyContent: "center", alignItems: "center" }}>
        <LinearProgress sx={{ width: "100%", maxWidth: 480 }} />
      </Box>
    );
  }

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default" }}>
      <CalendarioHeader
        currentMonthName={currentMonthName}
        onPreviousWeek={goToPreviousWeek}
        onNextWeek={goToNextWeek}
      />

      <Container maxWidth="xl" sx={{ py: 4 }}>
        <Box
          ref={scrollRef}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          onWheel={(e: WheelEvent<HTMLDivElement>) => { e.preventDefault(); }}
          sx={{ overflowX: "auto", overflowY: "hidden", pb: 2 }}
          style={{ cursor: "grab" }}
        >
          <Stack direction="row" spacing={2} sx={{ minWidth: { xs: 280, sm: "max-content" } }}>
            {weekDays.map((day) => {
              const fechaFormatted = format(day, "yyyy-MM-dd");
              const isDayLoading = loadingFechas[fechaFormatted] ?? false;
              const pedidosDelDia = pedidosPorFecha[fechaFormatted] || [];
              const isSelected = selectedDate ? isSameDay(day, selectedDate) : false;

              return (
                <DiaCalendarioCard
                  key={day.toString()}
                  day={day}
                  isSelected={isSelected}
                  isLoading={isDayLoading}
                  pedidosDelDia={pedidosDelDia}
                  onSelectDay={setSelectedDate}
                  onOpenDetalle={handleOpenDetallePedido}
                  onGoToEvaluacion={handleGoToEvaluacion}
                  onGoToDetalle={handleGoToDetalle}
                  onUpdatePendienteAEvaluacion={handleUpdatePendienteAEvaluacion}
                />
              );
            })}
          </Stack>
        </Box>
      </Container>

      <AgendaDetalle
        selectedDate={selectedDate}
        reservasList={reservasList}
        pedidosDelDia={selectedDate ? pedidosPorFecha[format(selectedDate, "yyyy-MM-dd")] || [] : []}
        cargandoReservas={cargandoReservas}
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
  );
}
