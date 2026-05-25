import {
  AccessTime,
  ApartmentRounded,
  ChevronRight,
} from "@mui/icons-material";
import {
  Box,
  Card,
  Chip,
  CircularProgress,
  IconButton,
  Paper,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import type { ReservaResponse } from "../../types";

interface ListaReservasDiaProps {
  selectedDate: Date | null;
  reservasList: ReservaResponse[];
  cargandoReservas: boolean;
  onOpenDetalleReserva: (reserva: ReservaResponse) => void;
}

export function ListaReservasDia({
  selectedDate,
  reservasList,
  cargandoReservas,
  onOpenDetalleReserva,
}: ListaReservasDiaProps) {
  if (cargandoReservas) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", p: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (reservasList.length === 0) {
    return (
      <Paper
        variant="outlined"
        sx={{
          p: 4,
          textAlign: "center",
          bgcolor: "grey.50",
          border: (theme) => `2px dashed ${theme.palette.divider}`,
        }}
      >
        <ApartmentRounded sx={{ fontSize: 48, color: "text.secondary", mb: 1, opacity: 0.2 }} />
        {selectedDate ? (
          <>
            <Typography variant="h6" sx={{ fontWeight: 700, color: "text.secondary" }}>
              Sin reservas para este día
            </Typography>
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              Los laboratorios están disponibles.
            </Typography>
          </>
        ) : (
          <>
            <Typography variant="h6" sx={{ fontWeight: 700, color: "text.secondary" }}>
              Seleccione una fecha
            </Typography>
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              Use el calendario o el selector de fecha para ver las reservas.
            </Typography>
          </>
        )}
      </Paper>
    );
  }

  return (
    <Stack spacing={2}>
      {reservasList.map((reserva) => {
        const hora = reserva.jornada === "Mañana" ? 9 : reserva.jornada === "Tarde" ? 14 : 18;

        return (
          <Card
            key={reserva.id}
            onClick={() => onOpenDetalleReserva(reserva)}
            sx={{
              p: 2,
              cursor: "pointer",
              transition: "all 0.3s ease",
              "&:hover": {
                boxShadow: 3,
                borderColor: "primary.main",
              },
            }}
          >
            <Box
              sx={{
                display: "flex",
                flexDirection: { xs: "column", sm: "row" },
                justifyContent: "space-between",
                alignItems: { xs: "stretch", sm: "center" },
                gap: 2,
              }}
            >
              <Box sx={{ flex: 1, display: "flex", flexDirection: { xs: "row", sm: "row" }, gap: { xs: 1, sm: 3 }, alignItems: "center" }}>
                <Box sx={{ textAlign: "center", minWidth: { xs: 50, sm: 60 } }}>
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>
                    {hora}:00
                  </Typography>
                  <Typography variant="caption" sx={{ color: "text.secondary" }}>
                    Inicia
                  </Typography>
                </Box>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                    {reserva.actividad}
                  </Typography>
                  <Stack direction="row" spacing={1} sx={{ mt: 0.5, flexWrap: "wrap" }}>
                    {reserva.laboratorio?.nombre ? (
                      <Chip label={reserva.laboratorio.nombre} size="small" />
                    ) : (
                      <Chip label="Sin laboratorio" size="small" color="default" />
                    )}
                    <Chip label={reserva.jornada} size="small" icon={<AccessTime />} />
                    <Chip label="Confirmado" size="small" color="success" />
                  </Stack>
                </Box>
              </Box>
              <Box sx={{ display: "flex", flexDirection: { xs: "row", sm: "row" }, justifyContent: "space-between", alignItems: "center", gap: 1, mt: { xs: 1, sm: 0 } }}>
                <Box sx={{ textAlign: { xs: "left", sm: "right" } }}>
                  <Typography variant="caption" sx={{ color: "text.secondary" }}>
                    Docente
                  </Typography>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                    {reserva.docente.nombre}
                  </Typography>
                </Box>
                <Tooltip title="Ver detalles">
                  <IconButton color="primary" size="small">
                    <ChevronRight />
                  </IconButton>
                </Tooltip>
              </Box>
            </Box>
          </Card>
        );
      })}
    </Stack>
  );
}
