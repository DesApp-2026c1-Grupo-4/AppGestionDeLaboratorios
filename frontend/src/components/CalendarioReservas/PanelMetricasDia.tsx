import {
  Box,
  CircularProgress,
  LinearProgress,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import type { OcupacionFechaResponse } from "../../types";

interface PanelMetricasDiaProps {
  ocupacion: OcupacionFechaResponse | null;
  vista: "total" | "jornada";
  cargando: boolean;
}

export function PanelMetricasDia({ ocupacion, vista, cargando }: PanelMetricasDiaProps) {
  if (cargando) {
    return (
      <Box sx={{ width: { xs: "100%", lg: 360 }, flexShrink: 0 }}>
        <Paper variant="outlined" sx={{ p: 3, minHeight: 280, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <CircularProgress />
        </Paper>
      </Box>
    );
  }

  if (!ocupacion) {
    return (
      <Box sx={{ width: { xs: "100%", lg: 360 }, flexShrink: 0 }}>
        <Paper variant="outlined" sx={{ p: 3, minHeight: 280, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center" }}>
          <Stack spacing={1}>
            <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
              Seleccione una fecha
            </Typography>
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              Aquí verá la ocupación total del día y el detalle por jornada.
            </Typography>
          </Stack>
        </Paper>
      </Box>
    );
  }

  const isEmpty =
    ocupacion.totalLaboratorios === 0 &&
    ocupacion.laboratoriosOcupados === 0 &&
    ocupacion.laboratoriosLibres === 0 &&
    ocupacion.ocupacion === 0 &&
    ocupacion.detallePorJornada.every((item) => item.laboratoriosOcupados === 0 && item.ocupacion === 0);

  if (isEmpty) {
    return (
      <Box sx={{ width: { xs: "100%", lg: 360 }, flexShrink: 0 }}>
        <Paper variant="outlined" sx={{ p: 3, minHeight: 280, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center" }}>
          <Stack spacing={1}>
            <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
              No hay reservas para este día
            </Typography>
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              El endpoint devolvió una agenda vacía para la fecha seleccionada.
            </Typography>
          </Stack>
        </Paper>
      </Box>
    );
  }

  const resumen = [
    { label: "CAPACIDAD TOTAL", color: "primary.main", bg: "primary.lighter", border: "primary.light", value: ocupacion.totalLaboratorios },
    { label: "OCUPADOS", color: "success.main", bg: "success.lighter", border: "success.light", value: ocupacion.laboratoriosOcupados },
    { label: "LIBRES", color: "info.main", bg: "info.lighter", border: "info.main", value: ocupacion.laboratoriosLibres },
    { label: "% OCUPACIÓN", color: "warning.main", bg: "warning.lighter", border: "warning.main", value: `${ocupacion.ocupacion.toFixed(2)}%` },
  ] as const;

  const jornadas = ocupacion.detallePorJornada.map((item, index) => {
    const palette = [
      { color: "secondary.main", bg: "secondary.lighter", border: "secondary.light" },
      { color: "info.main", bg: "info.lighter", border: "info.main" },
      { color: "success.main", bg: "success.lighter", border: "success.light" },
    ] as const;

    return { ...item, ...palette[index % palette.length] };
  });

  const nivelOcupacion = ocupacion.ocupacion >= 75 ? "Alto" : ocupacion.ocupacion >= 50 ? "Medio" : "Bajo";

  return (
    <Box sx={{ width: { xs: "100%", lg: 360 }, flexShrink: 0 }}>
      <Paper variant="outlined" sx={{ p: 2.5 }}>
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
          <Box>
            <Typography variant="caption" sx={{ fontWeight: 700, color: "text.secondary" }}>
              OCUPACIÓN GENERAL
            </Typography>
            <Typography variant="subtitle2" sx={{ fontWeight: 700, color: "primary.main", mt: 0.5 }}>
              {nivelOcupacion} ({ocupacion.ocupacion.toFixed(2)}%)
            </Typography>
          </Box>
          <Box sx={{ position: "relative", display: "inline-flex" }}>
            <CircularProgress variant="determinate" value={ocupacion.ocupacion} size={72} thickness={5} />
            <Box sx={{ top: 0, left: 0, bottom: 0, right: 0, position: "absolute", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Typography variant="caption" sx={{ fontWeight: 700 }}>
                {ocupacion.ocupacion.toFixed(0)}%
              </Typography>
            </Box>
          </Box>
        </Box>

        <Box sx={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 1.5, mb: 3 }}>
          {resumen.map((item) => (
            <Paper
              key={item.label}
              variant="outlined"
              sx={{ p: 1.5, textAlign: "center", bgcolor: item.bg, borderColor: item.border }}
            >
              <Typography variant="caption" sx={{ fontWeight: 700, color: item.color, display: "block", mb: 0.5 }}>
                {item.label}
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: 700, color: item.color }}>
                {item.value}
              </Typography>
            </Paper>
          ))}
        </Box>

        <Box sx={{ mb: 2 }}>
          <Typography variant="caption" sx={{ fontWeight: 700, color: "text.secondary", display: "block", mb: 1 }}>
            OCUPACIÓN DEL DÍA
          </Typography>
          <LinearProgress variant="determinate" value={ocupacion.ocupacion} sx={{ height: 10, borderRadius: 999 }} />
        </Box>

        {vista === "jornada" ? (
          <Stack spacing={1.5}>
            <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
              Ocupación por jornada
            </Typography>

            <Box sx={{ display: "grid", gap: 1.5 }}>
              {jornadas.map((item) => (
                <Paper key={item.jornada} variant="outlined" sx={{ p: 1.5, bgcolor: item.bg, borderColor: item.border }}>
                  <Stack spacing={1}>
                    <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 1 }}>
                      <Typography variant="body2" sx={{ fontWeight: 700, color: item.color }}>
                        {item.jornada}
                      </Typography>
                      <Typography variant="caption" sx={{ fontWeight: 700, color: item.color }}>
                        {item.laboratoriosOcupados} lab. · {item.ocupacion.toFixed(2)}%
                      </Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={item.ocupacion}
                      sx={{ height: 10, borderRadius: 999, bgcolor: "rgba(255,255,255,0.65)" }}
                    />
                  </Stack>
                </Paper>
              ))}
            </Box>
          </Stack>
        ) : null}
      </Paper>
    </Box>
  );
}
