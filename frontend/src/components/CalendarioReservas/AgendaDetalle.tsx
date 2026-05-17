import { Box, Container, Paper, Typography } from "@mui/material";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import type { PedidoResponse } from "../../services/api";
import type { ReservaResponse } from "../../types";
import { ListaReservasDia } from "./ListaReservasDia";
import { PanelMetricasDia } from "./PanelMetricasDia";

interface AgendaDetalleProps {
  selectedDate: Date | null;
  reservasList: ReservaResponse[];
  pedidosDelDia: PedidoResponse[];
  cargandoReservas: boolean;
  onOpenDetalleReserva: (reserva: ReservaResponse) => void;
}

export function AgendaDetalle({
  selectedDate,
  reservasList,
  pedidosDelDia,
  cargandoReservas,
  onOpenDetalleReserva,
}: AgendaDetalleProps) {
  return (
    <Paper elevation={0} sx={{ borderTop: (theme) => `1px solid ${theme.palette.divider}`, mt: 4 }}>
      <Container maxWidth="xl" sx={{ py: 4 }}>
        <Box sx={{ mb: 3 }}>
          <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
            Agenda de Uso
          </Typography>
          {selectedDate ? (
            <Typography variant="subtitle2" sx={{ color: "primary.main", fontWeight: 700 }}>
              {format(selectedDate, "EEEE d 'de' MMMM", { locale: es })}
            </Typography>
          ) : (
            <Typography variant="subtitle2" sx={{ color: "text.secondary" }}>
              Seleccione un día para ver las reservas
            </Typography>
          )}
        </Box>

        <Box sx={{ display: "flex", flexDirection: { xs: "column", lg: "row" }, gap: 2, mb: 3 }}>
          <PanelMetricasDia pedidosDelDia={pedidosDelDia} />

          <Box sx={{ flex: 1, minWidth: 0 }}>
            <ListaReservasDia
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
