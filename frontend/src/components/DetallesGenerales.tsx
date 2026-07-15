import type { ReactNode } from "react";
import { Box, Divider, Paper, Typography } from "@mui/material";
import {
  BiotechOutlined,
  CalendarTodayOutlined,
  GroupsOutlined,
  HelpOutlined,
  PersonOutlined,
  ScheduleOutlined,
  SchoolOutlined,
} from "@mui/icons-material";
import type { PedidoResponse } from "../services/api";
import { getJornadaHorarioLabel } from "../utils/jornadaHorario";

// ──────────────────────────────────────────────
// Helper: formatear fecha "YYYY-MM-DD" → "DD/MM/YYYY"
// ──────────────────────────────────────────────
function formatFecha(fecha: string): string {
  if (!fecha) return "—";
  const [year, month, day] = fecha.split("-");
  return `${day}/${month}/${year}`;
}

// ──────────────────────────────────────────────
// Sub-componente: campo icono + etiqueta + valor
// ──────────────────────────────────────────────
interface InfoFieldProps {
  icon: ReactNode;
  label: string;
  value: string | number;
}

function InfoField({ icon, label, value }: InfoFieldProps) {
  return (
    <Box sx={{ display: "flex", gap: 1.5 }}>
      <Box sx={{ color: "text.secondary", mt: 0.25, flexShrink: 0 }}>{icon}</Box>
      <Box>
        <Typography variant="caption" color="text.secondary" sx={{ display: "block", fontWeight: 600 }}>
          {label}
        </Typography>
        <Typography variant="body2" sx={{ fontWeight: 500 }}>
          {value !== "" && value !== undefined ? value : "—"}
        </Typography>
      </Box>
    </Box>
  );
}

// ──────────────────────────────────────────────
// Componente principal
// ──────────────────────────────────────────────

/** Recibe directamente un PedidoResponse y muestra los datos generales */
interface DetallesGeneralesProps {
  pedido: PedidoResponse;
  ocultarProfesor?: boolean;
}

export function DetallesGenerales({ pedido, ocultarProfesor = false }: DetallesGeneralesProps) {
  const {
    fecha,
    actividad,
    laboratorio,
    jornada,
    cantidadAlumnos,
    docente,
    comentarios,
  } = pedido;

  return (
    <Paper variant="outlined" sx={{ borderRadius: 2, overflow: "hidden", borderColor: 'grey.300' }}>
      {/* Cabecera */}
      <Box
        sx={{
          px: 3,
          py: 2,
          bgcolor: "white",
          color: "primary.main",
          display: "flex",
          alignItems: "center",
          gap: 1,
          borderBottom: "1px solid",
          borderColor: "grey.300",
        }}
      >
        <SchoolOutlined fontSize="small" />
        <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
          Información del pedido
        </Typography>
      </Box>

      {/* Grilla de campos */}
      <Box sx={{ p: 3 }}>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "repeat(3, 1fr)" },
            gap: 3,
          }}
        >
          <InfoField
            icon={<CalendarTodayOutlined fontSize="small" />}
            label="Fecha"
            value={formatFecha(fecha)}
          />
          <InfoField
            icon={<SchoolOutlined fontSize="small" />}
            label="Actividad"
            value={actividad}
          />
          <InfoField
            icon={<BiotechOutlined fontSize="small" />}
            label="Laboratorio"
            value={laboratorio.nombre}
          />
          <InfoField
            icon={<ScheduleOutlined fontSize="small" />}
            label="Jornada"
            value={getJornadaHorarioLabel(jornada)}
          />
          <InfoField
            icon={<GroupsOutlined fontSize="small" />}
            label="Cantidad de alumnos"
            value={cantidadAlumnos}
          />
          {!ocultarProfesor && (
            <InfoField
              icon={<PersonOutlined fontSize="small" />}
              label="Profesor a cargo"
              value={docente.nombre}
            />
          )}
        </Box>

        {/* Comentarios opcionales */}
        {comentarios && (
          <>
            <Divider sx={{ my: 2.5 }} />
            <Box sx={{ display: "flex", gap: 1, alignItems: "flex-start" }}>
              <HelpOutlined fontSize="small" sx={{ color: "text.secondary", mt: 0.25 }} />
              <Box>
                <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                  Comentarios
                </Typography>
                <Typography variant="body2">{comentarios}</Typography>
              </Box>
            </Box>
          </>
        )}
      </Box>
    </Paper>
  );
}
