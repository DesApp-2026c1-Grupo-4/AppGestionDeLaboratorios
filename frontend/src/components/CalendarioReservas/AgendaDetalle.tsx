import { useState } from "react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { Box, Container, Paper, Stack, ToggleButton, ToggleButtonGroup, Typography } from "@mui/material";
import type { ReservaResponse, OcupacionFechaResponse } from "../../types";
import { ListaReservasDia } from "./ListaReservasDia";
import { PanelMetricasDia } from "./PanelMetricasDia";

interface AgendaDetalleProps {
  selectedDate: Date | null;
  reservasList: ReservaResponse[];
  cargandoReservas: boolean;
  ocupacionDelDia: OcupacionFechaResponse | null;
  cargandoOcupacion: boolean;
  onOpenDetalleReserva: (reserva: ReservaResponse) => void;
}

export function AgendaDetalle({
  selectedDate,
  reservasList,
  cargandoReservas,
  ocupacionDelDia,
  cargandoOcupacion,
  onOpenDetalleReserva,
}: AgendaDetalleProps) {
  const [vistaOcupacion, setVistaOcupacion] = useState<"total" | "jornada">("total");

  return (
    <Paper elevation={0} sx={{ borderTop: (theme) => `1px solid ${theme.palette.divider}`, mt: 4 }}>
      <Container maxWidth="xl" sx={{ py: 4 }}>
        <Box sx={{ mb: 3 }}>
          <Stack
            direction={{ xs: "column", md: "row" }}
            spacing={2}
            sx={{ justifyContent: "space-between", alignItems: { xs: "stretch", md: "center" } }}
          >
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
                Agenda de Uso
              </Typography>
              {selectedDate ? (
                <Typography variant="subtitle2" sx={{ color: "primary.main", fontWeight: 700 }}>
                  {format(selectedDate, "EEEE d 'de' MMMM", { locale: es })}
                </Typography>
              ) : (
                <Typography variant="subtitle2" sx={{ color: "text.secondary" }}>
                  Seleccione un día para ver las reservas y la ocupación
                </Typography>
              )}
            </Box>

            <ToggleButtonGroup
              exclusive
              size="small"
              value={vistaOcupacion}
              onChange={(_, value: "total" | "jornada" | null) => {
                if (value) {
                  setVistaOcupacion(value);
                }
              }}
              aria-label="vista de ocupacion"
              sx={{
                borderRadius: 999,
                overflow: "hidden",
                alignSelf: { xs: "flex-start", md: "center" },
                "& .MuiToggleButton-root": {
                  px: 2,
                  py: 0.9,
                  border: 0,
                  textTransform: "none",
                  fontWeight: 700,
                  color: "text.secondary",
                  bgcolor: "action.hover",
                  "&:hover": {
                    bgcolor: "action.selected",
                  },
                },
                "& .MuiToggleButton-root.Mui-selected": {
                  color: "common.white",
                },
                "& .MuiToggleButton-root.Mui-selected:hover": {
                  opacity: 0.92,
                },
              }}
            >
              <ToggleButton value="total" sx={{ bgcolor: "primary.lighter", "&.Mui-selected": { bgcolor: "primary.main" } }}>
                Total del día
              </ToggleButton>
              <ToggleButton value="jornada" sx={{ bgcolor: "secondary.lighter", "&.Mui-selected": { bgcolor: "secondary.main" } }}>
                Por jornada
              </ToggleButton>
            </ToggleButtonGroup>
          </Stack>
        </Box>

        <Box sx={{ display: "flex", flexDirection: { xs: "column", lg: "row" }, gap: 2, mb: 3 }}>
          <PanelMetricasDia
            ocupacion={ocupacionDelDia}
            vista={vistaOcupacion}
            cargando={cargandoOcupacion}
          />

          <Box sx={{ flex: 1, minWidth: 0 }}>
            <ListaReservasDia
              selectedDate={selectedDate}
              reservasList={reservasList}
              cargandoReservas={cargandoReservas}
              onOpenDetalleReserva={onOpenDetalleReserva}
            />
          </Box>
        </Box>
      </Container>
    </Paper>
  );
}
