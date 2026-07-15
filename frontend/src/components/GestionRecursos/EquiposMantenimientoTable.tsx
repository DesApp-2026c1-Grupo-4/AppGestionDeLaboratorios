import { useState } from "react";
import {
  Box,
  Chip,
  IconButton,
  Paper,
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
import { BuildCircleOutlined, CheckCircleOutlined } from "@mui/icons-material";
import type { EquipoDetallado, Edificio, Laboratorio } from "../../types";
import { ConfirmDialog } from "./ConfirmDialog";

interface EquiposMantenimientoTableProps {
  equiposDetallados: EquipoDetallado[];
  laboratorios: Laboratorio[];
  edificios: Edificio[];
  onArreglarEquipo: (id: number) => void;
  procesando: number[];
  completados: number[];
}

export function EquiposMantenimientoTable({
  equiposDetallados,
  laboratorios,
  edificios,
  onArreglarEquipo,
  procesando,
  completados,
}: EquiposMantenimientoTableProps) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [targetId, setTargetId] = useState<number | null>(null);
  const [targetNombre, setTargetNombre] = useState("");

  const handleArreglar = (eq: EquipoDetallado) => {
    setTargetId(eq.id);
    setTargetNombre(eq.recurso?.nombre ?? `Equipo #${eq.id}`);
    setConfirmOpen(true);
  };

  const handleConfirm = () => {
    if (targetId !== null) {
      onArreglarEquipo(targetId);
    }
    setConfirmOpen(false);
    setTargetId(null);
    setTargetNombre("");
  };

  const getEdificioNombre = (eq: EquipoDetallado): string => {
    if (eq.laboratorio?.edificio?.nombre) return eq.laboratorio.edificio.nombre;
    const lab = laboratorios.find((l) => l.id === (eq.laboratorio?.id ?? 0));
    if (!lab) return "Sin edificio";
    const ed = edificios.find((e) => e.id === lab.edificio?.id);
    return ed?.nombre ?? "Sin edificio";
  };

  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up(950));

  return (
    <>
      {isDesktop && (
        <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2, borderColor: 'grey.300', overflowX: 'auto' }}>
          <Table size="small" sx={{ minWidth: 900 }}>
            <TableHead>
              <TableRow sx={{ bgcolor: "white", '& th': { borderBottom: '1px solid', borderBottomColor: 'grey.300' } }}>
                <TableCell align="center" sx={{ fontWeight: 600, fontSize: "0.75rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.05em", py: 1.5, whiteSpace: "nowrap" }}>Equipo</TableCell>
                <TableCell align="center" sx={{ fontWeight: 600, fontSize: "0.75rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.05em", py: 1.5, whiteSpace: "nowrap" }}>Razón</TableCell>
                <TableCell align="center" sx={{ fontWeight: 600, fontSize: "0.75rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.05em", py: 1.5, whiteSpace: "nowrap" }}>Usos restantes</TableCell>
                <TableCell align="center" sx={{ fontWeight: 600, fontSize: "0.75rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.05em", py: 1.5, whiteSpace: "nowrap" }}>Laboratorio</TableCell>
                <TableCell align="center" sx={{ fontWeight: 600, fontSize: "0.75rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.05em", py: 1.5, whiteSpace: "nowrap" }}>Edificio</TableCell>
                <TableCell align="center" sx={{ fontWeight: 600, fontSize: "0.75rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.05em", py: 1.5, whiteSpace: "nowrap" }}>Movible</TableCell>
                <TableCell align="center" sx={{ fontWeight: 600, fontSize: "0.75rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.05em", py: 1.5, width: 80, whiteSpace: "nowrap" }}>Acciones</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {equiposDetallados.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} sx={{ textAlign: "center", py: 4, color: "text.secondary" }}>
                    No hay equipos fuera de servicio.
                  </TableCell>
                </TableRow>
              ) : (
                equiposDetallados.map((eq) => (
                  <TableRow key={eq.id} hover sx={{ '&:nth-of-type(even)': { bgcolor: 'grey.50' } }}>
                    <TableCell align="center">
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        {eq.recurso?.nombre ?? `Equipo #${eq.id}`}
                      </Typography>
                      <Typography variant="caption" color="text.disabled">ID inst. #{eq.id}</Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 260, whiteSpace: "normal", wordBreak: "break-word" }}>
                        {eq.comentario ?? "—"}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {eq.usosRestantes}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Typography variant="body2" color="text.secondary">{eq.laboratorio?.nombre ?? "Sin laboratorio"}</Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Typography variant="body2" color="text.secondary">{getEdificioNombre(eq)}</Typography>
                    </TableCell>
                    <TableCell align="center">
                      {eq.esMovible
                        ? <Chip label="Sí" size="small" color="primary" variant="outlined" sx={{ fontWeight: 700, borderRadius: 1.5 }} />
                        : <Chip label="No" size="small" variant="outlined" sx={{ fontWeight: 700, borderRadius: 1.5 }} />}
                    </TableCell>
                    <TableCell align="center">
                      {completados.includes(eq.id) ? (
                        <Tooltip title="Completado">
                          <IconButton size="small" color="default" disabled>
                            <CheckCircleOutlined fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      ) : (
                        <Tooltip title={procesando.includes(eq.id) ? "Procesando..." : "Volver a disponible"}>
                          <span>
                            <IconButton size="small" color="success" onClick={() => handleArreglar(eq)} disabled={procesando.includes(eq.id)}>
                              <BuildCircleOutlined fontSize="small" />
                            </IconButton>
                          </span>
                        </Tooltip>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {!isDesktop && (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
        {equiposDetallados.length === 0 ? (
          <Paper variant="outlined" sx={{ p: 3, textAlign: "center", color: "text.secondary", borderRadius: 2, borderColor: 'grey.300' }}>
            No hay equipos fuera de servicio.
          </Paper>
        ) : (
          equiposDetallados.map((eq) => (
            <Paper key={eq.id} variant="outlined" sx={{ p: 2, borderRadius: 2, borderColor: 'grey.300', boxShadow: 'none' }}>
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 1, mb: 1.25 }}>
                <Box sx={{ minWidth: 0 }}>
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>Equipo</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 700 }}>
                    {eq.recurso?.nombre ?? `Equipo #${eq.id}`}
                  </Typography>
                  <Typography variant="caption" color="text.disabled">ID inst. #{eq.id}</Typography>
                </Box>
                <Box sx={{ display: "flex", gap: 0.25, flexShrink: 0 }}>
                  {completados.includes(eq.id) ? (
                    <Tooltip title="Completado">
                      <IconButton size="small" color="default" disabled>
                        <CheckCircleOutlined fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  ) : (
                    <Tooltip title={procesando.includes(eq.id) ? "Procesando..." : "Volver a disponible"}>
                      <IconButton size="small" color="success" onClick={() => handleArreglar(eq)} disabled={procesando.includes(eq.id)}>
                        <BuildCircleOutlined fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  )}
                </Box>
              </Box>
              <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 1 }}>
                <Paper variant="outlined" sx={{ p: 1.25, borderRadius: 1.5, borderColor: 'grey.300', bgcolor: 'grey.50' }}>
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>Razón</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 500, fontStyle: eq.comentario ? 'normal' : 'italic', mt: 0.5, wordBreak: 'break-word' }}>
                    {eq.comentario || "No especificada"}
                  </Typography>
                </Paper>
                <Paper variant="outlined" sx={{ p: 1.25, borderRadius: 1.5, borderColor: 'grey.300', bgcolor: 'grey.50' }}>
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>Laboratorio</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 500, mt: 0.5, lineHeight: 1.3 }}>
                    {eq.laboratorio?.nombre ?? "Sin laboratorio"}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
                    {getEdificioNombre(eq)}
                  </Typography>
                </Paper>
                <Paper variant="outlined" sx={{ p: 1.25, borderRadius: 1.5, borderColor: 'grey.300', bgcolor: 'grey.50' }}>
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>Usos restantes</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 700, mt: 0.5 }}>
                    {eq.usosRestantes}
                  </Typography>
                </Paper>
                <Paper variant="outlined" sx={{ p: 1.25, borderRadius: 1.5, borderColor: 'grey.300', bgcolor: 'grey.50' }}>
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>Movible</Typography>
                  {eq.esMovible
                    ? <Chip label="Sí" size="small" color="primary" variant="outlined" sx={{ mt: 0.5, fontWeight: 700, borderRadius: 1.5 }} />
                    : <Chip label="No" size="small" variant="outlined" sx={{ mt: 0.5, fontWeight: 700, borderRadius: 1.5 }} />}
                </Paper>
              </Box>
            </Paper>
          ))
        )}
        </Box>
      )}

      <ConfirmDialog
        open={confirmOpen}
        titulo="Volver a disponible"
        mensaje={`¿Seguro que querés volver a poner disponible el equipo "${targetNombre}"?`}
        icono={<BuildCircleOutlined color="success" />}
        botonConfirmar="Confirmar"
        colorConfirmar="success"
        onConfirm={handleConfirm}
        onClose={() => setConfirmOpen(false)}
      />
    </>
  );
}