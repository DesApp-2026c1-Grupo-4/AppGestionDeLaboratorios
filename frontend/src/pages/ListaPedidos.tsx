import {
  Box,
  Button,
  Chip,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  FormControlLabel,
  IconButton,
  Paper,
  Radio,
  RadioGroup,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { format } from "date-fns";
import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import FilterListIcon from "@mui/icons-material/FilterList";
import ClearIcon from "@mui/icons-material/Clear";
import VisibilityIcon from "@mui/icons-material/Visibility";
import { type Estado } from "../types";
import { pedidos } from "../mocks/pedidos";
import { estadoConfig, jornadaConfig } from "../css";

export function ListaPedidos() {
  const navigate = useNavigate();
  const lastActiveElementRef = useRef<HTMLElement | null>(null);

  const [modalAbierto, setModalAbierto] = useState(false);
  const [tipofiltro, setTipoFiltro] = useState<"fecha" | "estado">("fecha");
  const [fechaInput, setFechaInput] = useState<Date | null>(null);
  const [estadoInput, setEstadoInput] = useState<Estado | "">("");
  const [filtroActivo, setFiltroActivo] = useState<{
    tipo: "fecha" | "estado" | null;
    valor: string;
  }>({ tipo: null, valor: "" });

  const pedidosFiltrados = pedidos.filter((pedido) => {
    if (filtroActivo.tipo === "fecha") return pedido.fecha === filtroActivo.valor;
    if (filtroActivo.tipo === "estado") return pedido.estado === filtroActivo.valor;
    return true;
  });

  const handleAplicar = () => {
    if (tipofiltro === "fecha" && fechaInput) {
      setFiltroActivo({ tipo: "fecha", valor: format(fechaInput, "dd-MM-yyyy") });
    } else if (tipofiltro === "estado" && estadoInput) {
      setFiltroActivo({ tipo: "estado", valor: estadoInput });
    }
    setModalAbierto(false);
  };

  const handleLimpiarFiltro = () => {
    setFiltroActivo({ tipo: null, valor: "" });
    setFechaInput(null);
    setEstadoInput("");
  };

  const handleAbrirModal = () => {
    lastActiveElementRef.current = document.activeElement as HTMLElement | null;
    setModalAbierto(true);
  };

  const handleCerrarModal = () => {
    setModalAbierto(false);
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Box sx={{ minHeight: "100vh", backgroundColor: "background.default", py: 5 }}>
        <Container maxWidth="lg">
          {/* Encabezado */}
          <Box sx={{ mb: 4, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <Typography variant="h4" component="h1">
              Listado de pedidos
            </Typography>
            <Box sx={{ display: "flex", gap: 1 }}>
              {filtroActivo.tipo && (
                <Button
                  variant="outlined"
                  color="inherit"
                  size="small"
                  startIcon={<ClearIcon />}
                  onClick={handleLimpiarFiltro}
                  sx={{ textTransform: "none" }}
                >
                  Limpiar filtro
                </Button>
              )}
              <Button
                variant="outlined"
                startIcon={<FilterListIcon />}
                onClick={handleAbrirModal}
                sx={{ textTransform: "none" }}
              >
                Filtrar
              </Button>
            </Box>
          </Box>

          {/* Chip de filtro activo */}
          {filtroActivo.tipo && (
            <Box sx={{ mb: 2 }}>
              <Chip
                label={
                  filtroActivo.tipo === "fecha"
                    ? `Fecha: ${filtroActivo.valor}`
                    : `Estado: ${estadoConfig[filtroActivo.valor as Estado]?.label ?? filtroActivo.valor}`
                }
                color="primary"
                variant="outlined"
                onDelete={handleLimpiarFiltro}
                size="small"
              />
            </Box>
          )}

          {/* Tabla - Responsive */}
          <Box sx={{ display: { xs: "none", md: "block" } }}>
            <TableContainer component={Paper} elevation={2}>
              <Table>
                <TableHead sx={{ backgroundColor: "primary.main" }}>
                  <TableRow>
                    <TableCell sx={{ color: "primary.contrastText", fontWeight: 700 }} align="center">Profesor</TableCell>
                    <TableCell sx={{ color: "primary.contrastText", fontWeight: 700 }} align="center">Fecha</TableCell>
                    <TableCell sx={{ color: "primary.contrastText", fontWeight: 700 }} align="center">Jornada</TableCell>
                    <TableCell sx={{ color: "primary.contrastText", fontWeight: 700 }} align="center">Laboratorio</TableCell>
                    <TableCell sx={{ color: "primary.contrastText", fontWeight: 700 }} align="center">Estado</TableCell>
                    <TableCell sx={{ color: "primary.contrastText", fontWeight: 700 }} align="center">Acciones</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {pedidosFiltrados.length > 0 ? (
                    pedidosFiltrados.map((pedido, index) => (
                      <TableRow 
                        key={pedido.id} 
                        sx={{ 
                          backgroundColor: index % 2 === 0 ? "#fff" : "#f5f5f5",
                          "&:hover": { backgroundColor: "#d5d5d5" },
                        }}
                      >
                        <TableCell align="center">
                          <Typography variant="body2" color="text.primary">{pedido.nombreProfesor}</Typography>
                        </TableCell>
                        <TableCell align="center">
                          <Typography variant="body2">{pedido.fecha}</Typography>
                        </TableCell>
                        <TableCell align="center">
                          <Chip
                            label={pedido.jornada}
                            color={jornadaConfig[pedido.jornada].color}
                            size="small"
                            variant="outlined"
                          />
                        </TableCell>
                        <TableCell align="center">
                          <Typography variant="body2">{pedido.laboratorio}</Typography>
                        </TableCell>
                        <TableCell align="center">
                          <Chip
                            label={estadoConfig[pedido.estado]?.label ?? pedido.estado}
                            color={estadoConfig[pedido.estado]?.color ?? "warning"}
                            size="small"
                          />
                        </TableCell>
                        <TableCell align="center">
                          <Tooltip title="Ver detalle">
                            <IconButton
                              size="small"
                              color="primary"
                              onClick={() => navigate(`/pedidos/${pedido.id}`)}
                            >
                              <VisibilityIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                        <Typography variant="body2" color="text.secondary">
                          No se encontraron pedidos con los filtros aplicados.
                        </Typography>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>

          {/* Vista de tarjetas - Móvil */}
          <Box sx={{ display: { xs: "block", md: "none" } }}>
            {pedidosFiltrados.length > 0 ? (
              <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                {pedidosFiltrados.map((pedido) => (
                  <Paper key={pedido.id} elevation={2} sx={{ p: 2, backgroundColor: "#fff" }}>
                    <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
                      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <Typography variant="body2" color="text.secondary" sx={{ fontWeight: "bold" }}>
                          ID: {pedido.id}
                        </Typography>
                        <Tooltip title="Ver detalle">
                          <IconButton
                            size="small"
                            color="primary"
                            //onClick={() => navigate(`/pedido/${pedido.id}`)}
                          >
                            <VisibilityIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </Box>

                      <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 1 }}>
                        <Box>
                          <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 0.5 }}>
                            Fecha
                          </Typography>
                          <Typography variant="body2">{pedido.fecha}</Typography>
                        </Box>
                        <Box>
                          <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 0.5 }}>
                            Jornada
                          </Typography>
                          <Chip
                            label={pedido.jornada}
                            color={jornadaConfig[pedido.jornada].color}
                            size="small"
                            variant="outlined"
                          />
                        </Box>
                        <Box>
                          <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 0.5 }}>
                            Laboratorio
                          </Typography>
                          <Typography variant="body2">{pedido.laboratorio}</Typography>
                        </Box>
                        <Box>
                          <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 0.5 }}>
                            Estado
                          </Typography>
                          <Chip
                            label={estadoConfig[pedido.estado]?.label ?? pedido.estado}
                            color={estadoConfig[pedido.estado]?.color ?? "warning"}
                            size="small"
                          />
                        </Box>
                      </Box>
                    </Box>
                  </Paper>
                ))}
              </Box>
            ) : (
              <Paper elevation={2} sx={{ p: 3, textAlign: "center" }}>
                <Typography variant="body2" color="text.secondary">
                  No se encontraron pedidos con los filtros aplicados.
                </Typography>
              </Paper>
            )}
          </Box>

          <Box sx={{ mt: 2 }}>
            <Typography variant="caption" color="text.secondary">
              Total de pedidos: {pedidosFiltrados.length}
            </Typography>
          </Box>
        </Container>

        {/* Modal de filtros */}
        <Dialog
          open={modalAbierto}
          onClose={handleCerrarModal}
          fullWidth
          maxWidth="xs"
          disableAutoFocus
          disableEnforceFocus
          slotProps={{
            transition: {
              onExited: () => {
                const lastActive = lastActiveElementRef.current;
                if (lastActive && document.contains(lastActive)) {
                  lastActive.focus();
                }
              },
            },
          }}
        >
          <DialogTitle>Filtrar pedidos</DialogTitle>
          <Divider />
          <DialogContent sx={{ pt: 3 }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
              Filtrar por
            </Typography>
            <RadioGroup
              row
              value={tipofiltro}
              onChange={(e) => setTipoFiltro(e.target.value as "fecha" | "estado")}
              sx={{ mb: 3 }}
            >
              <FormControlLabel value="fecha" control={<Radio />} label="Fecha" />
              <FormControlLabel value="estado" control={<Radio />} label="Estado" />
            </RadioGroup>

            <Divider sx={{ mb: 3 }} />

            {tipofiltro === "fecha" ? (
              <DatePicker
                label="Seleccionar fecha"
                value={fechaInput}
                onChange={(newValue) => setFechaInput(newValue)}
                format="dd/MM/yyyy"
                closeOnSelect={false}
                containerprops={{
                  sx: { width: "100%" },
                }}
                slotProps={{
                  textField: { size: "small", fullWidth: true },
                  popper: {
                    disablePortal: true,
                  },
                }}
              />
            ) : (
              <FormControl component="fieldset" fullWidth>
                <RadioGroup
                  value={estadoInput}
                  onChange={(e) => setEstadoInput(e.target.value as Estado)}
                >
                  <FormControlLabel value="Pendiente" control={<Radio />} label="Pendiente" />
                  <FormControlLabel value="Aceptado" control={<Radio />} label="Aceptado" />
                  <FormControlLabel value="Rechazado" control={<Radio />} label="Rechazado" />
                  <FormControlLabel value="En curso" control={<Radio />} label="En curso" />
                </RadioGroup>
              </FormControl>
            )}
          </DialogContent>
          <Divider />
          <DialogActions sx={{ px: 3, py: 2 }}>
            <Button onClick={handleCerrarModal} color="inherit" sx={{ textTransform: "none" }}>
              Cancelar
            </Button>
            <Button
              onClick={handleAplicar}
              variant="contained"
              sx={{ textTransform: "none" }}
              disabled={tipofiltro === "fecha" ? !fechaInput : !estadoInput}
            >
              Aplicar
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </LocalizationProvider>
  );
}