import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Container,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { ArrowBackOutlined, DownloadOutlined, Inventory2Outlined, ScienceOutlined } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import type { Edificio, MovimientoStock, Recurso } from "../../types";
import type { PerEdificioStats } from "../../utils/historialStock";
import { TIPO_CONFIG, TIPOS_ORDEN, formatFecha } from "../../utils/historialStock";
import { ResumenTipos } from "../ResumenTipos";
import { formatearCantidad } from "../../utils/formatearCantidad";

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
        <Button variant="outlined" onClick={onVolver} sx={{ alignSelf: "flex-start", bgcolor: 'white', borderColor: 'grey.300', textTransform: 'none' }}>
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
        <Button variant="outlined" onClick={onVolver} sx={{ alignSelf: "flex-start", bgcolor: 'white', borderColor: 'grey.300', textTransform: 'none' }}>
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
            <ArrowBackOutlined fontSize="small" />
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
          variant="outlined"
          size="small"
          startIcon={<DownloadOutlined />}
          onClick={onDescargarPdf}
          disabled={descargandoPdf}
          sx={{ bgcolor: 'white', borderColor: 'grey.300', textTransform: 'none', fontWeight: 700 }}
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
    { label: "Stock actual", value: `${formatearCantidad(stockActual ?? 0)}`, detail: unidad, color: "primary.main" },
    { label: "Total entradas", value: `${formatearCantidad(totalEntradas)}`, detail: unidad, color: "success.main" },
    { label: "Total salidas", value: `${formatearCantidad(totalSalidas)}`, detail: unidad, color: "error.main" },
    { label: "Movimientos", value: `${totalMovimientos}`, detail: "registros", color: "text.primary" },
  ];

  return (
    <Box sx={{ display: "grid", gridTemplateColumns: { xs: "repeat(2, minmax(0, 1fr))", sm: "repeat(3, minmax(0, 1fr))", md: "repeat(4, minmax(0, 1fr))" }, gap: 2, mb: 3 }}>
      {cards.map((card) => (
        <Paper key={card.label} variant="outlined" sx={{ p: 2, borderRadius: 2, textAlign: "center", borderColor: 'grey.300' }}>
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
        <InputLabel id="edificio-filter-label" sx={{ color: 'grey.400', '&.Mui-focused': { color: 'primary.main' } }}>Edificio</InputLabel>
        <Select
          labelId="edificio-filter-label"
          label="Edificio"
          value={edificioId !== undefined ? String(edificioId) : ""}
          onChange={(e) => {
            const val = e.target.value;
            onChange(val === "" ? undefined : Number(val));
          }}
          sx={{ '& .MuiOutlinedInput-notchedOutline': { borderColor: 'grey.300' } }}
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

export function HistorialStockPorEdificio({
  perEdificioStats,
  unidad,
}: {
  perEdificioStats: PerEdificioStats[];
  unidad: string;
}) {
  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up(800));

  if (perEdificioStats.length === 0) return null;

  return (
    <Paper variant="outlined" sx={{ p: 0, borderRadius: 2, mb: 3, borderColor: 'grey.300', overflow: 'hidden' }}>
      <Box sx={{ px: 2, py: 1.5, bgcolor: 'white', borderBottom: '1px solid', borderColor: 'grey.300' }}>
        <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'primary.main' }}>
          Desglose por edificio
        </Typography>
      </Box>
      {isDesktop && (
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ bgcolor: "white", '& th': { borderBottom: '1px solid', borderBottomColor: 'grey.300' } }}>
                <TableCell sx={{ fontWeight: 600, fontSize: "0.75rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.05em", py: 1.5 }}>Edificio</TableCell>
                <TableCell sx={{ fontWeight: 600, fontSize: "0.75rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.05em", py: 1.5 }} align="right">Stock actual</TableCell>
                <TableCell sx={{ fontWeight: 600, fontSize: "0.75rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.05em", py: 1.5 }} align="right">Entradas</TableCell>
                <TableCell sx={{ fontWeight: 600, fontSize: "0.75rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.05em", py: 1.5 }} align="right">Salidas</TableCell>
                <TableCell sx={{ fontWeight: 600, fontSize: "0.75rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.05em", py: 1.5 }} align="right">Movimientos</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {perEdificioStats.map((entry, i) => (
                <TableRow key={entry.edificioId} hover sx={i % 2 === 1 ? { bgcolor: 'grey.50' } : {}}>
                  <TableCell>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>{entry.nombre}</Typography>
                  </TableCell>
                  <TableCell align="right">
                    <Typography variant="body2" sx={{ fontWeight: 700, color: 'primary.main' }}>{formatearCantidad(entry.stockActual)} {unidad}</Typography>
                  </TableCell>
                  <TableCell align="right">
                    <Typography variant="body2" sx={{ fontWeight: 600, color: 'success.main' }}>+{formatearCantidad(entry.totalEntradas)} {unidad}</Typography>
                  </TableCell>
                  <TableCell align="right">
                    <Typography variant="body2" sx={{ fontWeight: 600, color: 'error.main' }}>-{formatearCantidad(entry.totalSalidas)} {unidad}</Typography>
                  </TableCell>
                  <TableCell align="right">
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>{entry.totalMovimientos} registros</Typography>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
      {!isDesktop && (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, p: 2 }}>
          {perEdificioStats.map((entry) => (
            <Paper key={entry.edificioId} variant="outlined" sx={{ borderRadius: 2, overflow: 'hidden', borderColor: 'grey.300' }}>
              <Box sx={{ px: 2, py: 1, bgcolor: 'white', borderBottom: '1px solid', borderColor: 'grey.300' }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'primary.main' }}>{entry.nombre}</Typography>
              </Box>
              <Box sx={{ p: 1.5, display: 'flex', flexDirection: 'column', gap: 1 }}>
                {[
                  { label: 'Stock actual', value: `${formatearCantidad(entry.stockActual)}`, detail: unidad, color: 'primary.main' },
                  { label: 'Entradas', value: `+${formatearCantidad(entry.totalEntradas)}`, detail: unidad, color: 'success.main' },
                  { label: 'Salidas', value: `-${formatearCantidad(entry.totalSalidas)}`, detail: unidad, color: 'error.main' },
                  { label: 'Movimientos', value: `${entry.totalMovimientos}`, detail: 'registros', color: 'text.primary' },
                ].map((card) => (
                  <Box key={card.label} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="caption" color="text.secondary">{card.label}</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700, color: card.color }}>{card.value} {card.detail}</Typography>
                  </Box>
                ))}
              </Box>
            </Paper>
          ))}
        </Box>
      )}
    </Paper>
  );
}

export function HistorialStockTabla({ movimientos, unidad, edificioNombreMap, ocultarEdificio }: { movimientos: MovimientoStock[]; unidad: string; edificioNombreMap: Record<number, string>; ocultarEdificio?: boolean }) {
  const navigate = useNavigate();
  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up(800));

  return (
    <>
      {/* Desktop: table */}
      {isDesktop && (
        <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2, borderColor: 'grey.300', overflowX: 'auto' }}>
          <Table size="small" sx={{ minWidth: 760 }}>
            <TableHead>
              <TableRow sx={{ bgcolor: "white", '& th': { borderBottom: '1px solid', borderBottomColor: 'grey.300' } }}>
                <TableCell sx={{ fontWeight: 600, fontSize: "0.75rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.05em", py: 1.5 }}>Fecha</TableCell>
                <TableCell sx={{ fontWeight: 600, fontSize: "0.75rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.05em", py: 1.5 }} align="center">Tipo</TableCell>
                <TableCell sx={{ fontWeight: 600, fontSize: "0.75rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.05em", py: 1.5 }} align="right">Cantidad</TableCell>
                <TableCell sx={{ fontWeight: 600, fontSize: "0.75rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.05em", py: 1.5 }} align="center">Pedido</TableCell>
                {!ocultarEdificio && <TableCell sx={{ fontWeight: 600, fontSize: "0.75rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.05em", py: 1.5 }}>Edificio</TableCell>}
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
                    <TableRow key={movimiento.id} hover sx={{ '&:nth-of-type(even)': { bgcolor: 'grey.50' } }}>
                      <TableCell>
                        <Typography variant="body2">{formatFecha(movimiento.fecha)}</Typography>
                      </TableCell>
                      <TableCell align="center">
                        <Chip
                          label={cfg.label}
                          size="small"
                          color={cfg.color}
                          variant="outlined"
                          sx={{ borderRadius: 1.5, borderColor: 'grey.300', "& .MuiChip-label": { fontWeight: 700 } }}
                        />
                      </TableCell>
                      <TableCell align="right">
                        <Typography variant="body2" sx={{ fontWeight: 600, color: cfg.color === "success" ? "success.main" : cfg.color === "info" ? "info.main" : cfg.color === "warning" ? "warning.main" : "error.main" }}>
                          {cfg.signo}{formatearCantidad(movimiento.cantidad)} {unidad}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        {movimiento.pedidoId != null ? (
                          <Chip
                            label={`#${movimiento.pedidoId}`}
                            size="small"
                            variant="outlined"
                            clickable
                            onClick={() => navigate(`/pedidos/${movimiento.pedidoId}`)}
                            sx={{ fontWeight: 700, borderRadius: 1.5, borderColor: 'grey.300' }}
                          />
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
      )}

      {/* Mobile: cards */}
      {!isDesktop && (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
          {movimientos.length === 0 ? (
            <Paper variant="outlined" sx={{ p: 3, textAlign: "center", color: "text.secondary", borderRadius: 2, borderColor: 'grey.300' }}>
              Sin movimientos registrados.
            </Paper>
          ) : (
            movimientos.map((movimiento) => {
              const cfg = TIPO_CONFIG[movimiento.tipo];
              const nombreEdificio = !ocultarEdificio && movimiento.edificioId !== undefined
                ? edificioNombreMap[movimiento.edificioId] ?? `Edificio ${movimiento.edificioId}`
                : null;
              return (
                <Paper key={movimiento.id} variant="outlined" sx={{ p: 2, borderRadius: 2, borderColor: 'grey.300', boxShadow: 'none' }}>
                  <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 1, mb: 1.25 }}>
                    <Box sx={{ minWidth: 0 }}>
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                        Fecha
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 700 }}>
                        {formatFecha(movimiento.fecha)}
                      </Typography>
                    </Box>
                    <Chip
                      label={cfg.label}
                      size="small"
                      color={cfg.color}
                      variant="outlined"
                      sx={{ borderRadius: 1.5, borderColor: 'grey.300', "& .MuiChip-label": { fontWeight: 700 } }}
                    />
                  </Box>

                  <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 1 }}>
                    <Paper variant="outlined" sx={{ p: 1.25, borderRadius: 1.5, borderColor: 'grey.300', bgcolor: 'grey.50' }}>
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                        Cantidad
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 700, color: cfg.color === "success" ? "success.main" : cfg.color === "info" ? "info.main" : cfg.color === "warning" ? "warning.main" : "error.main" }}>
                        {cfg.signo}{formatearCantidad(movimiento.cantidad)} {unidad}
                      </Typography>
                    </Paper>

                    <Paper variant="outlined" sx={{ p: 1.25, borderRadius: 1.5, borderColor: 'grey.300', bgcolor: 'grey.50' }}>
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                        Pedido
                      </Typography>
                      {movimiento.pedidoId != null ? (
                        <Chip
                          label={`#${movimiento.pedidoId}`}
                          size="small"
                          variant="outlined"
                          clickable
                          onClick={() => navigate(`/pedidos/${movimiento.pedidoId}`)}
                          sx={{ mt: 0.5, fontWeight: 700, borderRadius: 1.5, borderColor: 'grey.300', alignSelf: 'flex-start' }}
                        />
                      ) : (
                        <Typography variant="body2" color="text.disabled" sx={{ mt: 0.5 }}>
                          —
                        </Typography>
                      )}
                    </Paper>

                    <Paper variant="outlined" sx={{ p: 1.25, borderRadius: 1.5, borderColor: 'grey.300', bgcolor: 'grey.50', gridColumn: '1 / -1' }}>
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                        Edificio
                      </Typography>
                      {nombreEdificio ? (
                        <Typography variant="body2" sx={{ fontWeight: 600, mt: 0.5 }}>
                          {nombreEdificio}
                        </Typography>
                      ) : (
                        <Typography variant="body2" color="text.disabled" sx={{ mt: 0.5 }}>
                          —
                        </Typography>
                      )}
                    </Paper>
                  </Box>
                </Paper>
              );
            })
          )}
        </Box>
      )}
    </>
  );
}
