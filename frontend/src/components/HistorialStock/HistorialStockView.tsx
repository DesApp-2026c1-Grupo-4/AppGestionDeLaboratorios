import { Alert, Box, Button, Chip, CircularProgress, Container, FormControl, IconButton, InputLabel, MenuItem, Paper, Select, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Tooltip, Typography } from "@mui/material";
import { ArrowBack, DownloadOutlined, Inventory2Outlined, ScienceOutlined } from "@mui/icons-material";
import type { Edificio, MovimientoStock, Recurso } from "../../types";
import type { PerEdificioStats } from "../../utils/historialStock";
import { TIPO_CONFIG, TIPOS_ORDEN, formatFecha } from "../../utils/historialStock";
import { ResumenTipos } from "../ResumenTipos";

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
          El historial de stock solo está disponible para materiales, reactivos y sustancias básicas.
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
  edificios,
  esMaterial,
  descargandoPdf,
  onVolver,
  onDescargarPdf,
}: {
  recurso: Recurso | null;
  edificios: string[];
  esMaterial: boolean;
  descargandoPdf: boolean;
  onVolver: () => void;
  onDescargarPdf: () => void;
}) {
  const Icon = esMaterial ? Inventory2Outlined : ScienceOutlined;
  const accentColor: "success" | "secondary" | "info" = esMaterial ? "success" : recurso?.tipo?.nombre === "sustancia_basica" ? "info" : "secondary";

  const tipoNombre = esMaterial ? "Material" : recurso?.tipo?.nombre === "sustancia_basica" ? "Sustancia básica" : "Reactivo";
  const esReactivoConPrep = recurso?.requierePreparacion;
  const subtitle = esReactivoConPrep
    ? "Reactivo"
    : edificios.length > 0
      ? `${tipoNombre} — ${edificios.join(" — ")}`
      : `${tipoNombre} — Sin edificio`;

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
            {subtitle}
          </Typography>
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
    <Box sx={{ display: "grid", gridTemplateColumns: { xs: "repeat(2, minmax(0, 1fr))", sm: "repeat(3, minmax(0, 1fr))", md: "repeat(4, minmax(0, 1fr))" }, gap: 2, mb: 3 }}>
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

export function HistorialStockResumenTipos({ resumenPorTipo, unidad, label }: { resumenPorTipo: Record<string, number>; unidad: string; label?: string }) {
  return (
    <ResumenTipos
      title={label ?? "Resumen por tipo de movimiento"}
      data={resumenPorTipo}
      config={TIPO_CONFIG}
      order={TIPOS_ORDEN}
      unidad={unidad}
    />
  );
}

export function HistorialStockFilterEdificio({
  edificioId,
  edificiosDisponibles,
  onChange,
}: {
  edificioId: number | undefined;
  edificiosDisponibles: Edificio[];
  onChange: (id: number | undefined) => void;
}) {
  if (edificiosDisponibles.length <= 1) return null;

  return (
    <Box sx={{ display: "flex", flexDirection: { xs: "column", sm: "row" }, alignItems: { xs: "stretch", sm: "center" }, gap: 1.5, mb: 3 }}>
      <Typography variant="body2" color="text.secondary">
        Filtrar por:
      </Typography>
      <FormControl size="small" sx={{ width: { xs: "100%", sm: 200 } }}>
        <InputLabel id="edificio-filter-label">Edificio</InputLabel>
        <Select
          labelId="edificio-filter-label"
          label="Edificio"
          value={edificioId !== undefined ? String(edificioId) : ""}
          onChange={(e) => {
            const val = e.target.value;
            onChange(val === "" ? undefined : Number(val));
          }}
        >
          <MenuItem value="">Todos los edificios</MenuItem>
          {edificiosDisponibles.map((ed) => (
            <MenuItem key={ed.id} value={String(ed.id)}>{ed.nombre}</MenuItem>
          ))}
        </Select>
      </FormControl>
    </Box>
  );
}

const EDIFICIO_ACCENT_COLORS: Record<number, string> = {};
let colorIdx = 0;
const COLORS = ["#1976d2", "#388e3c", "#f57c00", "#d32f2f", "#7b1fa2", "#00796b", "#5d4037", "#c2185b"];

function getColorForEdificio(id: number): string {
  if (!EDIFICIO_ACCENT_COLORS[id]) {
    EDIFICIO_ACCENT_COLORS[id] = COLORS[colorIdx % COLORS.length];
    colorIdx++;
  }
  return EDIFICIO_ACCENT_COLORS[id];
}

export function HistorialStockPorEdificio({
  perEdificioStats,
  unidad,
}: {
  perEdificioStats: PerEdificioStats[];
  unidad: string;
}) {
  if (perEdificioStats.length === 0) return null;

  return (
    <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, mb: 3 }}>
      <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>
        Desglose por edificio
      </Typography>
      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "repeat(auto-fill, minmax(280px, 1fr))" }, gap: 2 }}>
        {perEdificioStats.map((entry) => {
        const accent = getColorForEdificio(entry.edificioId);
        const cards = [
          { label: "Stock actual", value: `${entry.stockActual}`, detail: unidad, color: "primary.main" },
          { label: "Total entradas", value: `${entry.totalEntradas}`, detail: unidad, color: "success.main" },
          { label: "Total salidas", value: `${entry.totalSalidas}`, detail: unidad, color: "error.main" },
          { label: "Movimientos", value: `${entry.totalMovimientos}`, detail: "registros", color: "text.primary" },
        ];
        return (
          <Paper key={entry.edificioId} variant="outlined" sx={{ borderRadius: 2, overflow: "hidden" }}>
            <Box sx={{ bgcolor: accent, color: "#fff", px: 2, py: 1 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>{entry.nombre}</Typography>
            </Box>
            <Box sx={{ p: 1.5, display: "flex", flexDirection: "column", gap: 1 }}>
              {cards.map((card) => (
                <Box key={card.label} sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <Typography variant="caption" color="text.secondary">{card.label}</Typography>
                  <Box sx={{ textAlign: "right" }}>
                    <Typography variant="body2" sx={{ fontWeight: 700, color: card.color, lineHeight: 1.2 }}>{card.value}</Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ fontSize: "0.65rem" }}>{card.detail}</Typography>
                  </Box>
                </Box>
              ))}
            </Box>
          </Paper>
        );
      })}
      </Box>
    </Paper>
  );
}

export function HistorialStockTabla({ movimientos, unidad, edificioNombreMap, ocultarEdificio }: { movimientos: MovimientoStock[]; unidad: string; edificioNombreMap: Record<number, string>; ocultarEdificio?: boolean }) {
  return (
    <>
      {/* Desktop: table */}
      <Box sx={{ display: { xs: "none", sm: "block" } }}>
        <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ bgcolor: "grey.50" }}>
                <TableCell sx={{ fontWeight: 600 }}>Fecha</TableCell>
                <TableCell sx={{ fontWeight: 600 }} align="center">Tipo</TableCell>
                <TableCell sx={{ fontWeight: 600 }} align="right">Cantidad</TableCell>
                <TableCell sx={{ fontWeight: 600 }} align="center">Pedido</TableCell>
                {!ocultarEdificio && <TableCell sx={{ fontWeight: 600 }}>Edificio</TableCell>}
              </TableRow>
            </TableHead>
            <TableBody>
              {movimientos.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={ocultarEdificio ? 4 : 5} sx={{ textAlign: "center", py: 4, color: "text.secondary" }}>
                    Sin movimientos registrados.
                  </TableCell>
                </TableRow>
              ) : (
                movimientos.map((movimiento) => {
                  const cfg = TIPO_CONFIG[movimiento.tipo];
                  const nombreEdificio = !ocultarEdificio && movimiento.edificioId !== undefined
                    ? edificioNombreMap[movimiento.edificioId] ?? `Edificio ${movimiento.edificioId}`
                    : null;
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
                        <Typography variant="body2" sx={{ fontWeight: 600, color: cfg.color === "success" ? "success.main" : cfg.color === "info" ? "info.main" : cfg.color === "warning" ? "warning.main" : "error.main" }}>
                          {cfg.signo}{Number(movimiento.cantidad).toString()} {unidad}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        {movimiento.pedidoId != null ? (
                          <Chip label={`#${movimiento.pedidoId}`} size="small" variant="outlined" sx={{ fontWeight: 600 }} />
                        ) : (
                          <Typography variant="body2" color="text.disabled">—</Typography>
                        )}
                      </TableCell>
                      {!ocultarEdificio && (
                        <TableCell>
                          {nombreEdificio ? (
                            <Typography variant="body2" color="text.secondary">{nombreEdificio}</Typography>
                          ) : (
                            <Typography variant="body2" color="text.disabled">—</Typography>
                          )}
                        </TableCell>
                      )}
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>

      {/* Mobile: cards */}
      <Box sx={{ display: { xs: "flex", sm: "none" }, flexDirection: "column", gap: 1.5 }}>
        {movimientos.length === 0 ? (
          <Paper variant="outlined" sx={{ p: 3, textAlign: "center", color: "text.secondary" }}>
            Sin movimientos registrados.
          </Paper>
        ) : (
          movimientos.map((movimiento) => {
            const cfg = TIPO_CONFIG[movimiento.tipo];
            const nombreEdificio = !ocultarEdificio && movimiento.edificioId !== undefined
              ? edificioNombreMap[movimiento.edificioId] ?? `Edificio ${movimiento.edificioId}`
              : null;
            return (
              <Paper key={movimiento.id} variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 1 }}>
                  <Typography variant="caption" color="text.secondary">{formatFecha(movimiento.fecha)}</Typography>
                  <Chip
                    label={cfg.label}
                    size="small"
                    color={cfg.color}
                    variant="outlined"
                    sx={{ "& .MuiChip-label": { fontWeight: 700 } }}
                  />
                </Box>
                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, alignItems: "center" }}>
                  <Typography variant="body2" sx={{ fontWeight: 600, color: cfg.color === "success" ? "success.main" : cfg.color === "info" ? "info.main" : cfg.color === "warning" ? "warning.main" : "error.main" }}>
                    {cfg.signo}{Number(movimiento.cantidad).toString()} {unidad}
                  </Typography>
                  {movimiento.pedidoId != null && (
                    <Chip label={`Pedido #${movimiento.pedidoId}`} size="small" variant="outlined" />
                  )}
                  {nombreEdificio && (
                    <Typography variant="caption" color="text.secondary">{nombreEdificio}</Typography>
                  )}
                </Box>
              </Paper>
            );
          })
        )}
      </Box>
    </>
  );
}
