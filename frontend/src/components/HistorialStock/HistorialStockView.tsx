import { Alert, Box, Button, Chip, CircularProgress, Container, IconButton, Paper, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Tooltip, Typography } from "@mui/material";
import { ArrowBack, DownloadOutlined, Inventory2Outlined, ScienceOutlined } from "@mui/icons-material";
import type { MovimientoStock, Recurso } from "../../types";
import { TIPO_CONFIG, TIPOS_ORDEN, formatFecha } from "../../utils/historialStock";

export function HistorialStockLoading() {
  return (
    <Container maxWidth="md" sx={{ py: 6, display: "flex", justifyContent: "center" }}>
      <CircularProgress />
    </Container>
  );
}

export function HistorialStockError({ message, onVolver }: { message: string; onVolver: () => void }) {
  return (
    <Container maxWidth="md" sx={{ py: 6 }}>
      <Stack spacing={2}>
        <Alert severity="error">{message}</Alert>
        <Button variant="contained" onClick={onVolver} sx={{ alignSelf: "flex-start" }}>
          Volver a gestión de recursos
        </Button>
      </Stack>
    </Container>
  );
}

export function HistorialStockInvalidId() {
  return (
    <Container maxWidth="md" sx={{ py: 6 }}>
      <Alert severity="warning">El identificador del recurso no es válido.</Alert>
    </Container>
  );
}

export function HistorialStockRestricted({ onVolver }: { onVolver: () => void }) {
  return (
    <Container maxWidth="md" sx={{ py: 6 }}>
      <Stack spacing={2}>
        <Alert severity="warning">
          El historial de stock solo está disponible para materiales y reactivos.
        </Alert>
        <Button variant="contained" onClick={onVolver} sx={{ alignSelf: "flex-start" }}>
          Volver a gestión de recursos
        </Button>
      </Stack>
    </Container>
  );
}

export function HistorialStockHeader({
  recurso,
  edificio,
  esMaterial,
  descargandoPdf,
  onVolver,
  onDescargarPdf,
}: {
  recurso: Recurso | null;
  edificio?: string | null;
  esMaterial: boolean;
  descargandoPdf: boolean;
  onVolver: () => void;
  onDescargarPdf: () => void;
}) {
  const Icon = esMaterial ? Inventory2Outlined : ScienceOutlined;
  const accentColor = esMaterial ? "success" : "secondary";

  return (
    <>
      <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1.5, mb: 3, flexWrap: "wrap" }}>
        <Tooltip title="Volver">
          <IconButton onClick={onVolver} size="small" sx={{ mt: 0.25 }}>
            <ArrowBack fontSize="small" />
          </IconButton>
        </Tooltip>
        <Icon fontSize="small" color={accentColor} sx={{ mt: 0.5 }} />
        <Box sx={{ flex: 1, minWidth: 240 }}>
          <Typography variant="h5" sx={{ fontWeight: 700 }}>
            {recurso?.nombre}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Historial de movimientos de stock
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            {recurso?.tipo?.nombre}
          </Typography>
          {edificio ? (
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
              {edificio}
            </Typography>
          ) : null}
        </Box>
        <Button
          variant="contained"
          startIcon={<DownloadOutlined />}
          onClick={onDescargarPdf}
          disabled={descargandoPdf}
        >
          {descargandoPdf ? "Generando PDF..." : "Descargar PDF"}
        </Button>
      </Box>
    </>
  );
}

export function HistorialStockResumen({
  stockActual,
  totalEntradas,
  totalSalidas,
  totalMovimientos,
  unidad,
}: {
  stockActual: number | null;
  totalEntradas: number;
  totalSalidas: number;
  totalMovimientos: number;
  unidad: string;
}) {
  const cards = [
    { label: "Stock actual", value: `${stockActual ?? 0}`, detail: unidad, color: "primary.main" },
    { label: "Total entradas", value: `${totalEntradas}`, detail: unidad, color: "success.main" },
    { label: "Total salidas", value: `${totalSalidas}`, detail: unidad, color: "error.main" },
    { label: "Movimientos", value: `${totalMovimientos}`, detail: "registros", color: "text.primary" },
  ];

  return (
    <Box sx={{ display: "grid", gridTemplateColumns: { xs: "repeat(2, minmax(0, 1fr))", md: "repeat(4, minmax(0, 1fr))" }, gap: 2, mb: 3 }}>
      {cards.map((card) => (
        <Paper key={card.label} variant="outlined" sx={{ p: 2, borderRadius: 2, textAlign: "center" }}>
          <Typography variant="caption" color="text.secondary">{card.label}</Typography>
          <Typography variant="h5" sx={{ fontWeight: 700, color: card.color }}>{card.value}</Typography>
          <Typography variant="caption" color="text.secondary">{card.detail}</Typography>
        </Paper>
      ))}
    </Box>
  );
}

export function HistorialStockResumenTipos({ resumenPorTipo, unidad }: { resumenPorTipo: Record<string, number>; unidad: string }) {
  return (
    <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, mb: 3 }}>
      <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>
        Resumen por tipo de movimiento
      </Typography>
      <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap" }} useFlexGap>
        {TIPOS_ORDEN.map((tipo) => {
          const cfg = TIPO_CONFIG[tipo];
          return (
            <Chip
              key={tipo}
              label={`${cfg.label}: ${resumenPorTipo[tipo]} ${unidad}`}
              color={cfg.color}
              variant="outlined"
              sx={{ fontWeight: 700 }}
            />
          );
        })}
      </Stack>
    </Paper>
  );
}

export function HistorialStockTabla({ movimientos, unidad }: { movimientos: MovimientoStock[]; unidad: string }) {
  return (
    <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
      <Table size="small">
        <TableHead>
          <TableRow sx={{ bgcolor: "grey.50" }}>
            <TableCell sx={{ fontWeight: 600 }}>Fecha</TableCell>
            <TableCell sx={{ fontWeight: 600 }} align="center">Tipo</TableCell>
            <TableCell sx={{ fontWeight: 600 }} align="right">Cantidad</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {movimientos.length === 0 ? (
            <TableRow>
              <TableCell colSpan={3} sx={{ textAlign: "center", py: 4, color: "text.secondary" }}>
                Sin movimientos registrados.
              </TableCell>
            </TableRow>
          ) : (
            movimientos.map((movimiento) => {
              const cfg = TIPO_CONFIG[movimiento.tipo];
              return (
                <TableRow key={movimiento.id} hover>
                  <TableCell>
                    <Typography variant="body2">{formatFecha(movimiento.fecha)}</Typography>
                  </TableCell>
                  <TableCell align="center">
                    <Chip
                      label={cfg.label}
                      size="small"
                      color={cfg.color}
                      variant="outlined"
                      sx={{ "& .MuiChip-label": { fontWeight: 700 } }}
                    />
                  </TableCell>
                  <TableCell align="right">
                    <Typography variant="body2" sx={{ fontWeight: 600, color: cfg.color === "success" ? "success.main" : "error.main" }}>
                      {cfg.signo}{movimiento.cantidad} {unidad}
                    </Typography>
                  </TableCell>
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
