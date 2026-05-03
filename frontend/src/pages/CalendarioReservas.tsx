import { useMemo, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Button,
  Card,
  Chip,
  Container,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  LinearProgress,
  Paper,
  Stack,
  Tooltip,
  Typography,
  useTheme,
  Alert,
} from "@mui/material";
import {
  ChevronLeft,
  ChevronRight,
  CheckCircle,
  ApartmentRounded,
  Group,
  AccessTime,
  WarningRounded,
  Assessment,
} from "@mui/icons-material";
import {
  format,
  startOfWeek,
  addDays,
  addWeeks,
  subWeeks,
  isSameDay,
} from "date-fns";
import { es } from "date-fns/locale";
import { apiPedidos, type PedidoResponse } from "../services/api";

export function CalendarioReservas() {
  const theme = useTheme();
  const navigate = useNavigate();
  
  const [loading, setLoading] = useState(true);
  const [pedidos, setPedidos] = useState<PedidoResponse[]>([]);
  const [currentWeek, setCurrentWeek] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedReserva, setSelectedReserva] = useState<PedidoResponse | null>(null);
  const [openDetail, setOpenDetail] = useState(false);

  const currentMonthName = useMemo(() => format(currentWeek, "MMMM yyyy", { locale: es }), [currentWeek]);

  useEffect(() => {
    const fetchPedidos = async () => {
      try {
        setLoading(true);
        const response = await apiPedidos.getAll({ limit: 100 });
        setPedidos(response.data);
      } catch (err) {
        console.error("Error fetching pedidos:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchPedidos();
  }, []);

  const startDate = useMemo(() => {
    const start = startOfWeek(currentWeek, { weekStartsOn: 0 });
    return start;
  }, [currentWeek]);

  const weekDays = useMemo(() => {
    return Array.from({ length: 7 }).map((_, i) => addDays(startDate, i));
  }, [startDate]);

  const reservasDelDia = useMemo(() => {
    if (!selectedDate) return [];
    const targetDateStr = format(selectedDate, "yyyy-MM-dd");
    return pedidos.filter((res) => {
      return res.fecha === targetDateStr;
    }).sort((a, b) => {
      const aHour = a.jornada === "Mañana" ? 9 : a.jornada === "Tarde" ? 14 : 18;
      const bHour = b.jornada === "Mañana" ? 9 : b.jornada === "Tarde" ? 14 : 18;
      return aHour - bHour;
    });
  }, [pedidos, selectedDate]);

  const handleViewReserva = (res: PedidoResponse) => {
    setSelectedReserva(res);
    setOpenDetail(true);
  };

  const handleEvaluarPedido = (id: number) => {
    const res = pedidos.find(p => p.id === id);
    if (res) {
      setSelectedReserva(res);
      setOpenDetail(true);
    }
  };

  const handleCloseDetail = () => {
    setOpenDetail(false);
    setSelectedReserva(null);
  };

  const getRecursosPorTipo = (pedido: PedidoResponse, tipo: string) => {
    return pedido.pedidoRecursos
      .filter(pr => pr.recurso.tipo.nombre === tipo)
      .map((pr, i) => ({
        key: `${tipo}-${i}`,
        label: `${pr.recurso.nombre} (${pr.cantidad})`
      }));
  };

  if (loading) {
    return (
      <Box sx={{ minHeight: "100vh", display: "flex", justifyContent: "center", alignItems: "center" }}>
        <LinearProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default" }}>
      {/* Header Corporativo */}
      <Paper elevation={0} sx={{ borderBottom: `1px solid ${theme.palette.divider}`, p: 2 }}>
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <Box sx={{ bgcolor: "primary.main", p: 1, borderRadius: 1, color: "white" }}>
              <ApartmentRounded />
            </Box>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 700 }}>
                BioLab Manager
              </Typography>
              <Typography variant="caption" sx={{ color: "text.secondary" }}>
                Gestión de Laboratorios de Docencia
              </Typography>
            </Box>
          </Box>
          <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
            <Tooltip title="Semana anterior">
              <IconButton size="small" onClick={() => setCurrentWeek(subWeeks(currentWeek, 1))}>
                <ChevronLeft />
              </IconButton>
            </Tooltip>
            <Box sx={{ px: 2, textAlign: "center", minWidth: 120 }}>
              <Typography variant="caption" sx={{ color: "text.secondary" }}>
                Semana
              </Typography>
              <Typography variant="subtitle2" sx={{ fontWeight: 700, color: "primary.main" }}>
                {currentMonthName}
              </Typography>
            </Box>
            <Tooltip title="Semana siguiente">
              <IconButton size="small" onClick={() => setCurrentWeek(addWeeks(currentWeek, 1))}>
                <ChevronRight />
              </IconButton>
            </Tooltip>
          </Stack>
        </Box>
      </Paper>

      {/* Grilla Horizontal de Días */}
      <Container maxWidth="xl" sx={{ py: 4 }}>
        <Box sx={{ overflowX: "auto", pb: 2 }}>
          <Stack direction="row" spacing={2} sx={{ minWidth: { xs: 280, sm: "max-content" } }}>
            {weekDays.map((day) => {
const fechaFormatted = format(day, "yyyy-MM-dd");
              const reservas = pedidos.filter((r) => r.fecha === fechaFormatted);
              const aceptadas = reservas.filter((r) => r.estado.toLowerCase() === "aceptado");
              const pendientes = reservas.filter((r) => r.estado.toLowerCase() === "pendiente");
              const rechazadas = reservas.filter((r) => r.estado.toLowerCase() === "rechazado");
              const isSelected = selectedDate ? isSameDay(day, selectedDate) : false;

              return (
                <Card
                  key={day.toString()}
                  onClick={() => setSelectedDate(day)}
                  sx={{
                    width: { xs: "100%", sm: 340 },
                    minWidth: { xs: 260, sm: 340 },
                    p: 2,
                    cursor: "pointer",
                    border: `2px solid ${isSelected ? theme.palette.primary.main : "transparent"}`,
                    boxShadow: isSelected ? `0 0 0 8px ${theme.palette.primary.light}` : 1,
                    transition: "all 0.3s ease",
                    "&:hover": {
                      borderColor: theme.palette.divider,
                      boxShadow: 2,
                    },
                  }}
                >
                  <Stack spacing={2}>
                    {/* Header del Día */}
                    <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <Box>
                        <Typography variant="caption" sx={{ fontWeight: 700, color: "primary.main" }}>
                          {format(day, "EEEE", { locale: es }).toUpperCase()}
                        </Typography>
                        <Typography variant="h5" sx={{ fontWeight: 700 }}>
                          {format(day, "d")}
                        </Typography>
                      </Box>
                      {isSelected && (
                        <Box sx={{ bgcolor: "primary.main", color: "white", p: 1, borderRadius: "50%" }}>
                          <CheckCircle fontSize="small" />
                        </Box>
                      )}
                    </Box>

                    {/* Reservas Aceptadas */}
                    <Box>
                      <Typography variant="caption" sx={{ fontWeight: 700, color: "text.secondary", display: "flex", alignItems: "center", gap: 0.5 }}>
                        <Box sx={{ width: 6, height: 6, bgcolor: "success.main", borderRadius: "50%" }} />
                        RESERVAS CONFIRMADAS
                      </Typography>
                      <Stack spacing={1} sx={{ mt: 1 }}>
                        {aceptadas.length > 0 ? (
                          aceptadas.map((res) => (
                            <Paper key={res.id} variant="outlined" sx={{ p: 1.5, bgcolor: "success.lighter", borderColor: "success.light" }} onClick={() => handleViewReserva(res)}>
                              <Chip label={res.jornada} size="small" color="success" variant="outlined" sx={{ mb: 0.5, display: "block" }} />
                              <Typography variant="subtitle2" sx={{ fontWeight: 700, fontSize: "0.875rem" }}>
                                {res.actividad}
                              </Typography>
                              <Typography variant="caption" sx={{ color: "text.secondary", display: "flex", alignItems: "center", gap: 0.5 }}>
                                <ApartmentRounded fontSize="small" /> {res.laboratorio?.nombre || "Sin laboratorio"}
                              </Typography>
                            </Paper>
                          ))
                        ) : (
                          <Typography variant="caption" sx={{ color: "text.secondary" }}>
                            Sin reservas
                          </Typography>
                        )}
                      </Stack>
                    </Box>

                    {/* Reservas Pendientes */}
                    <Box>
                      <Typography variant="caption" sx={{ fontWeight: 700, color: "text.secondary", display: "flex", alignItems: "center", gap: 0.5 }}>
                        <Box sx={{ width: 6, height: 6, bgcolor: "warning.main", borderRadius: "50%" }} />
                        PEDIDOS POR EVALUAR
                      </Typography>
                      <Stack spacing={1} sx={{ mt: 1 }}>
                        {pendientes.length > 0 ? (
                          pendientes.map((res) => (
                            <Paper
                              key={res.id}
                              variant="outlined"
                              sx={{
                                p: 1.5,
                                bgcolor: "info.lighter",
                                borderColor: "info.main",
                                cursor: "pointer",
                                "&:hover": { boxShadow: 2 },
                              }}
                              onClick={() => handleEvaluarPedido(res.id)}
                            >
                              <Chip label={res.jornada} size="small" color="info" variant="outlined" sx={{ mb: 0.5, display: "block" }} />
                              <Typography variant="subtitle2" sx={{ fontWeight: 700, fontSize: "0.875rem" }}>
                                {res.actividad}
                              </Typography>
                              <Typography variant="caption" sx={{ color: "text.secondary", display: "flex", alignItems: "center", gap: 0.5 }}>
                                <Group fontSize="small" /> {res.cantidadAlumnos} alumnos
                              </Typography>
                              <Chip
                                label="Evaluar"
                                size="small"
                                icon={<Assessment fontSize="small" />}
                                sx={{ mt: 0.5, bgcolor: "info.main", color: "white" }}
                              />
                            </Paper>
                          ))
                        ) : (
                          <Typography variant="caption" sx={{ color: "text.secondary" }}>
                            Sin pedidos pendientes
                          </Typography>
                        )}
                      </Stack>
                    </Box>

                    {/* Reservas Rechazadas */}
                    <Box>
                      <Typography variant="caption" sx={{ fontWeight: 700, color: "text.secondary", display: "flex", alignItems: "center", gap: 0.5 }}>
                        <Box sx={{ width: 6, height: 6, bgcolor: "error.main", borderRadius: "50%" }} />
                        PEDIDOS RECHAZADOS
                      </Typography>
                      <Stack spacing={1} sx={{ mt: 1 }}>
                        {rechazadas.length > 0 ? (
                          rechazadas.map((res) => (
                            <Paper key={res.id} variant="outlined" sx={{ p: 1.5, bgcolor: "error.lighter", borderColor: "error.light" }} onClick={() => handleViewReserva(res)}>
                              <Chip label={res.jornada} size="small" color="error" variant="outlined" sx={{ mb: 0.5, display: "block" }} />
                              <Typography variant="subtitle2" sx={{ fontWeight: 700, fontSize: "0.875rem" }}>
                                {res.actividad}
                              </Typography>
                              <Typography variant="caption" sx={{ color: "text.secondary", display: "flex", alignItems: "center", gap: 0.5 }}>
                                <ApartmentRounded fontSize="small" /> {res.laboratorio?.nombre || "Sin laboratorio"}
                              </Typography>
                            </Paper>
                          ))
                        ) : (
                          <Typography variant="caption" sx={{ color: "text.secondary" }}>
                            Sin rechazos
                          </Typography>
                        )}
                      </Stack>
                    </Box>
                  </Stack>
                </Card>
              );
            })}
          </Stack>
        </Box>
      </Container>

      {/* Agenda Detallada Inferior */}
      <Paper elevation={0} sx={{ borderTop: `1px solid ${theme.palette.divider}`, mt: 4 }}>
        <Container maxWidth="xl" sx={{ py: 4 }}>
          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "300px 1fr" }, gap: 4 }}>
            {/* Estadísticas del Día */}
            <Box>
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
                  Agenda de Uso
                </Typography>
                {selectedDate ? (
                  <Typography variant="subtitle2" sx={{ color: "primary.main", fontWeight: 700, mb: 2 }}>
                    {format(selectedDate, "EEEE d 'de' MMMM", { locale: es })}
                  </Typography>
                ) : (
                  <Typography variant="subtitle2" sx={{ color: "text.secondary", mb: 2 }}>
                    Seleccione un día para ver las reservas
                  </Typography>
                )}

                <Stack spacing={2}>
                  {/* Ocupación */}
                  <Paper variant="outlined" sx={{ p: 2 }}>
                    <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1 }}>
                      <Typography variant="caption" sx={{ fontWeight: 700, color: "text.secondary" }}>
                        OCUPACIÓN
                      </Typography>
                      <Typography variant="caption" sx={{ fontWeight: 700, color: "primary.main" }}>
                        Alto
                      </Typography>
                    </Box>
                    <LinearProgress variant="determinate" value={75} />
                  </Paper>

                  {/* Contadores */}
                  <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 1 }}>
                    <Paper variant="outlined" sx={{ p: 1.5, textAlign: "center", bgcolor: "success.lighter", borderColor: "success.light" }}>
                      <Typography variant="caption" sx={{ fontWeight: 700, color: "success.main", display: "block" }}>
                        CONFIRMADOS
                      </Typography>
                      <Typography variant="h6" sx={{ fontWeight: 700, color: "success.main" }}>
                        {reservasDelDia.filter((r) => r.estado.toLowerCase() === "aceptado").length}
                      </Typography>
                    </Paper>
                    <Paper variant="outlined" sx={{ p: 1.5, textAlign: "center", bgcolor: "warning.lighter", borderColor: "warning.main" }}>
                      <Typography variant="caption" sx={{ fontWeight: 700, color: "warning.main", display: "block" }}>
                        PENDIENTES
                      </Typography>
                      <Typography variant="h6" sx={{ fontWeight: 700, color: "warning.main" }}>
                        {reservasDelDia.filter((r) => r.estado.toLowerCase() === "pendiente").length}
                      </Typography>
                    </Paper>
                  </Box>
                </Stack>
              </Box>
            </Box>

            {/* Lista de Reservas */}
            <Box>
              <Stack spacing={2}>
                {reservasDelDia.length > 0 ? (
                  reservasDelDia.map((res) => {
                    const hora = res.jornada === "Mañana" ? 9 : res.jornada === "Tarde" ? 14 : 18;
                    return (
                      <Card
                        key={res.id}
                        onClick={() => handleViewReserva(res)}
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
                        <Box sx={{ display: "flex", flexDirection: { xs: "column", sm: "row" }, justifyContent: "space-between", alignItems: { xs: "stretch", sm: "center" }, gap: 2 }}>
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
                                {res.actividad}
                              </Typography>
                              <Stack direction="row" spacing={1} sx={{ mt: 0.5, flexWrap: "wrap" }}>
                                  {res.laboratorio?.nombre ? (
                                  <Chip label={res.laboratorio.nombre} size="small" />
                                ) : (
                                  <Chip label="Sin laboratorio" size="small" color="default" />
                                )}
                                  <Chip label={res.jornada} size="small" icon={<AccessTime />} />
                                  <Chip 
                                    label={res.estado} 
                                    size="small" 
                                    color={res.estado.toLowerCase() === "aceptado" ? "success" : res.estado.toLowerCase() === "pendiente" ? "warning" : "error"} 
                                  />
                                </Stack>
                              </Box>
                          </Box>
                          <Box sx={{ display: "flex", flexDirection: { xs: "row", sm: "row" }, justifyContent: "space-between", alignItems: "center", gap: 1, mt: { xs: 1, sm: 0 } }}>
                            <Box sx={{ textAlign: { xs: "left", sm: "right" } }}>
                              <Typography variant="caption" sx={{ color: "text.secondary" }}>
                                Docente
                              </Typography>
                              <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                                {res.docente.nombre}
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
                  })
                ) : (
                  <Paper
                    variant="outlined"
                    sx={{
                      p: 4,
                      textAlign: "center",
                      bgcolor: "grey.50",
                      border: `2px dashed ${theme.palette.divider}`,
                    }}
                  >
                    <ApartmentRounded sx={{ fontSize: 48, color: "text.secondary", mb: 1, opacity: 0.2 }} />
                    <Typography variant="h6" sx={{ fontWeight: 700, color: "text.secondary" }}>
                      Sin reservas para este día
                    </Typography>
                    <Typography variant="body2" sx={{ color: "text.secondary" }}>
                      Los laboratorios están disponibles.
                    </Typography>
                  </Paper>
                )}
              </Stack>
            </Box>
          </Box>
        </Container>
      </Paper>

      {/* Modal de Detalle */}
      <Dialog open={openDetail} onClose={handleCloseDetail} maxWidth="sm" fullWidth>
        {selectedReserva && (
          <>
            <DialogTitle sx={{ pb: 1 }}>
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <Box>
                  <Chip
                    label={selectedReserva.estado.toLowerCase() === "aceptado" ? "Aprobado" : selectedReserva.estado}
                    color={selectedReserva.estado.toLowerCase() === "aceptado" ? "success" : selectedReserva.estado.toLowerCase() === "pendiente" ? "warning" : "error"}
                    sx={{ mb: 1 }}
                  />
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>
                    {selectedReserva.actividad}
                  </Typography>
                  <Typography variant="body2" sx={{ color: "text.secondary" }}>
                    {selectedReserva.laboratorio.nombre || "Sin laboratorio especificado"}
                  </Typography>
                </Box>
                <Box sx={{ textAlign: "right" }}>
                  <Typography variant="caption" sx={{ color: "text.secondary" }}>
                    Turno
                  </Typography>
                  <Typography variant="h6" sx={{ fontWeight: 700, color: "primary.main" }}>
                    {selectedReserva.jornada}
                  </Typography>
                </Box>
              </Box>
            </DialogTitle>

            <DialogContent dividers>
              <Stack spacing={2}>
                {/* Información General */}
                <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 }}>
                  <Paper variant="outlined" sx={{ p: 1.5 }}>
                    <Typography variant="caption" sx={{ fontWeight: 700, color: "text.secondary" }}>
                      LABORATORIO
                    </Typography>
                    <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                      {selectedReserva.laboratorio.nombre}
                    </Typography>
                  </Paper>
                  <Paper variant="outlined" sx={{ p: 1.5 }}>
                    <Typography variant="caption" sx={{ fontWeight: 700, color: "text.secondary" }}>
                      CAPACIDAD
                    </Typography>
                    <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                      {selectedReserva.cantidadAlumnos} Alumnos
                    </Typography>
                  </Paper>
                </Box>

                {/* Recursos */}
                <Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>
                    Recursos Solicitados
                  </Typography>
                  <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
                    {getRecursosPorTipo(selectedReserva, "equipo").map(item => (
                      <Chip key={item.key} label={item.label} size="small" color="primary" variant="outlined" />
                    ))}
                    {getRecursosPorTipo(selectedReserva, "material").map(item => (
                      <Chip key={item.key} label={item.label} size="small" color="success" variant="outlined" />
                    ))}
                    {getRecursosPorTipo(selectedReserva, "reactivo").map(item => (
                      <Chip key={item.key} label={item.label} size="small" color="secondary" variant="outlined" />
                    ))}
                  </Box>
                </Box>

                {/* Alerta */}
                <Alert severity="info" icon={<WarningRounded />}>
                  <Typography variant="caption">
                    <strong>Recordatorio:</strong> Esta reserva incluye 1 hora de preparación previa y 30 minutos de limpieza posterior.
                  </Typography>
                </Alert>
              </Stack>
            </DialogContent>

            <DialogActions>
              <Button onClick={handleCloseDetail} variant="outlined">
                Cerrar
              </Button>
              {selectedReserva?.estado.toLowerCase() === "pendiente" && (
                <Button
                  onClick={() => {
                    handleCloseDetail();
                    navigate(`/pedidos/${selectedReserva.id}/evaluacion`);
                  }}
                  variant="contained"
                  color="warning"
                  startIcon={<Assessment />}
                >
                  Evaluar Pedido
                </Button>
              )}
              {selectedReserva?.estado.toLowerCase() !== "pendiente" && (
                <Button 
                  onClick={() => {
                    handleCloseDetail();
                    navigate(`/pedidos/${selectedReserva.id}`);
                  }} 
                  variant="contained"
                >
                  Ver Detalle
                </Button>
              )}
            </DialogActions>
          </>
        )}
      </Dialog>
    </Box>
  );
}