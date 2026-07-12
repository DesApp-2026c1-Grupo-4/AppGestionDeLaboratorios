import { useState, forwardRef, useCallback } from "react";
import {
  ApartmentOutlined,
  AssessmentOutlined,
  CheckCircleOutlined,
  ChevronRightOutlined,
  GroupOutlined,
} from "@mui/icons-material";
import { Box, Card, Chip, Stack, Typography, useTheme } from "@mui/material";
import type { PedidoResponse } from "../../services/api";
import { PedidoResumenChip } from "./PedidoResumenChip";
import { SeccionPedidosEstado } from "./SeccionPedidosEstado";

interface DiaCalendarioCardProps {
  day: Date;
  isSelected: boolean;
  isLoading: boolean;
  pedidosDelDia: PedidoResponse[];
  onSelectDay: (day: Date) => void;
  onOpenDetalle: (pedido: PedidoResponse, day: Date) => void;
  onGoToEvaluacion: (pedido: PedidoResponse) => void;
  onGoToDetalle: (pedido: PedidoResponse) => void;
  onUpdatePendienteAEvaluacion: (pedido: PedidoResponse) => Promise<void>;
}

type SectionKey = "aceptadas" | "enCurso" | "pendientes" | "rechazadas";

export const DiaCalendarioCard = forwardRef<HTMLDivElement, DiaCalendarioCardProps>(function DiaCalendarioCard(
  {
    day,
    isSelected,
    isLoading,
    pedidosDelDia,
    onSelectDay,
    onOpenDetalle,
    onGoToEvaluacion,
    onGoToDetalle,
    onUpdatePendienteAEvaluacion,
  },
  ref
) {
  const theme = useTheme();
  const [expandedSections, setExpandedSections] = useState<Set<SectionKey>>(new Set());

  const toggleSection = useCallback((section: SectionKey) => {
    setExpandedSections(prev => {
      const next = new Set(prev);
      if (next.has(section)) {
        next.delete(section);
      } else {
        next.add(section);
      }
      return next;
    });
  }, []);

  const fechaDay = day.toString();

  const aceptadas = pedidosDelDia.filter((pedido) => pedido.estado?.toLowerCase() === "aceptado");
  const enCurso = pedidosDelDia.filter((pedido) => pedido.estado?.toLowerCase() === "en curso");
  const pendientes = pedidosDelDia.filter((pedido) => pedido.estado?.toLowerCase() === "pendiente");
  const rechazadas = pedidosDelDia.filter((pedido) => pedido.estado?.toLowerCase() === "rechazado");

  return (
    <Card
      ref={ref}
      key={fechaDay}
      onClick={() => !isLoading && onSelectDay(day)}
      sx={{
        ...(isLoading && { opacity: 0.6, pointerEvents: "none" }),
        flex: "1 1 0",
        minWidth: { xs: 260, sm: 340 },
        p: 2,
        cursor: "pointer",
        border: `2px solid ${isSelected ? theme.palette.primary.main : "transparent"}`,
        boxShadow: isSelected ? `0 0 0 8px ${theme.palette.primary.light}` : 1,
        transition: "all 0.3s ease",
        "&:hover": {
          borderColor: isLoading ? "transparent" : theme.palette.divider,
          boxShadow: isLoading ? 1 : 2,
        },
      }}
    >
      <Stack spacing={1.5}>
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Box>
            <Typography variant="caption" sx={{ fontWeight: 700, color: "primary.main" }}>
              {day.toLocaleDateString("es-ES", { weekday: "long" }).toUpperCase()}
            </Typography>
            <Typography variant="h5" sx={{ fontWeight: 700 }}>
              {day.getDate()}
            </Typography>
          </Box>
          {isSelected ? (
            <Box sx={{ bgcolor: "primary.main", color: "white", p: 1, borderRadius: "50%" }}>
              <CheckCircleOutlined fontSize="small" />
            </Box>
          ) : null}
        </Box>

        <SeccionPedidosEstado
          title="RESERVAS CONFIRMADAS"
          dotColor="success.main"
          items={aceptadas}
          emptyText="Sin reservas"
          expanded={expandedSections.has("aceptadas")}
          onToggle={() => toggleSection("aceptadas")}
          renderItem={(pedido) => (
            <PedidoResumenChip
              key={pedido.id}
              chipLabel={pedido.jornada}
              chipColor="success"
              paperBackground="success.lighter"
              paperBorderColor="success.light"
              onClick={() => onOpenDetalle(pedido, day)}
              action={
                <Chip
                  label="Detalle"
                  size="small"
                  variant="outlined"
                  icon={<ChevronRightOutlined />}
                  onClick={(event) => {
                    event.stopPropagation();
                    onGoToDetalle(pedido);
                  }}
                  sx={{ color: "success.main", borderColor: "success.main" }}
                />
              }
            >
              <Typography variant="subtitle2" sx={{ fontWeight: 700, fontSize: "0.875rem" }}>
                {pedido.actividad}
              </Typography>
              <Typography variant="caption" sx={{ color: "text.secondary", display: "flex", alignItems: "center", gap: 0.5 }}>
                <ApartmentOutlined fontSize="small" /> {pedido.laboratorio?.nombre || "Sin laboratorio"}
              </Typography>
            </PedidoResumenChip>
          )}
        />

        <SeccionPedidosEstado
          title="EN CURSO"
          dotColor="info.main"
          items={enCurso}
          emptyText="Sin pedidos en curso"
          expanded={expandedSections.has("enCurso")}
          onToggle={() => toggleSection("enCurso")}
          renderItem={(pedido) => (
            <PedidoResumenChip
              key={pedido.id}
              chipLabel={pedido.jornada}
              chipColor="info"
              paperBackground="info.lighter"
              paperBorderColor="info.main"
              onClick={() => onOpenDetalle(pedido, day)}
              action={
                <>
                  <Chip
                    label="Evaluar"
                    size="small"
                    variant="outlined"
                    icon={<AssessmentOutlined fontSize="small" />}
                    onClick={(event) => {
                      event.stopPropagation();
                      onGoToEvaluacion(pedido);
                    }}
                    sx={{ color: "info.main", borderColor: "info.main" }}
                  />
                  <Chip
                    label="Detalle"
                    size="small"
                    variant="outlined"
                    icon={<ChevronRightOutlined />}
                    onClick={(event) => {
                      event.stopPropagation();
                      onGoToDetalle(pedido);
                    }}
                    sx={{ color: "info.main", borderColor: "info.main" }}
                  />
                </>
              }
            >
              <Typography variant="subtitle2" sx={{ fontWeight: 700, fontSize: "0.875rem" }}>
                {pedido.actividad}
              </Typography>
              <Typography variant="caption" sx={{ color: "text.secondary", display: "flex", alignItems: "center", gap: 0.5 }}>
                <GroupOutlined fontSize="small" /> {pedido.cantidadAlumnos} alumnos
              </Typography>
            </PedidoResumenChip>
          )}
        />

        <SeccionPedidosEstado
          title="PEDIDOS PENDIENTES"
          dotColor="warning.main"
          items={pendientes}
          emptyText="Sin pedidos pendientes"
          expanded={expandedSections.has("pendientes")}
          onToggle={() => toggleSection("pendientes")}
          renderItem={(pedido) => (
            <PedidoResumenChip
              key={pedido.id}
              chipLabel={pedido.jornada}
              chipColor="warning"
              paperBackground="warning.lighter"
              paperBorderColor="warning.main"
              onClick={() => onOpenDetalle(pedido, day)}
              action={
                <>
                  <Chip
                    label="Evaluar"
                    size="small"
                    variant="outlined"
                    icon={<AssessmentOutlined fontSize="small" />}
                    onClick={async (event) => {
                      event.stopPropagation();
                      try {
                        await onUpdatePendienteAEvaluacion(pedido);
                        onGoToEvaluacion(pedido);
                      } catch (error) {
                        console.error("Error actualizando estado:", error);
                      }
                    }}
                    sx={{ color: "warning.main", borderColor: "warning.main" }}
                  />
                  <Chip
                    label="Detalle"
                    size="small"
                    variant="outlined"
                    icon={<ChevronRightOutlined />}
                    onClick={(event) => {
                      event.stopPropagation();
                      onGoToDetalle(pedido);
                    }}
                    sx={{ color: "warning.main", borderColor: "warning.main" }}
                  />
                </>
              }
            >
              <Typography variant="subtitle2" sx={{ fontWeight: 700, fontSize: "0.875rem" }}>
                {pedido.actividad}
              </Typography>
              <Typography variant="caption" sx={{ color: "text.secondary", display: "flex", alignItems: "center", gap: 0.5 }}>
                <GroupOutlined fontSize="small" /> {pedido.cantidadAlumnos} alumnos
              </Typography>
            </PedidoResumenChip>
          )}
        />

        <SeccionPedidosEstado
          title="PEDIDOS RECHAZADOS"
          dotColor="error.main"
          items={rechazadas}
          emptyText="Sin rechazos"
          expanded={expandedSections.has("rechazadas")}
          onToggle={() => toggleSection("rechazadas")}
          renderItem={(pedido) => (
            <PedidoResumenChip
              key={pedido.id}
              chipLabel={pedido.jornada}
              chipColor="error"
              paperBackground="error.lighter"
              paperBorderColor="error.light"
              onClick={() => onOpenDetalle(pedido, day)}
              action={
                <Chip
                  label="Detalle"
                  size="small"
                  variant="outlined"
                  icon={<ChevronRightOutlined />}
                  onClick={(event) => {
                    event.stopPropagation();
                    onGoToDetalle(pedido);
                  }}
                  sx={{ color: "error.main", borderColor: "error.main" }}
                />
              }
            >
              <Typography variant="subtitle2" sx={{ fontWeight: 700, fontSize: "0.875rem" }}>
                {pedido.actividad}
              </Typography>
              <Typography variant="caption" sx={{ color: "text.secondary", display: "flex", alignItems: "center", gap: 0.5 }}>
                <ApartmentOutlined fontSize="small" /> {pedido.laboratorio?.nombre || "Sin laboratorio"}
              </Typography>
            </PedidoResumenChip>
          )}
        />
      </Stack>
    </Card>
  );
});
