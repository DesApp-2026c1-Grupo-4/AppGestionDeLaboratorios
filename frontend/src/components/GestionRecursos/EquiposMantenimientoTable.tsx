import { useState, useMemo } from "react";
import {
  Box,
  Card,
  CardContent,
  Chip,
  Grid,
  IconButton,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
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
    const ed = edificios.find((e) => e.id === (lab as any).edificio_id);
    return ed?.nombre ?? "Sin edificio";
  };

  const filtrados = useMemo(() => {
    return equiposDetallados;
  }, [equiposDetallados]);

  return (
    <>
      <Box sx={{ display: { xs: "none", sm: "block" } }}>
        <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ bgcolor: "grey.50" }}>
                <TableCell align="center" sx={{ fontWeight: 500, fontSize: "0.875rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.02857em", py: 1.5 }}>Equipo</TableCell>
                <TableCell align="center" sx={{ fontWeight: 500, fontSize: "0.875rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.02857em", py: 1.5 }}>Justificación</TableCell>
                <TableCell align="center" sx={{ fontWeight: 500, fontSize: "0.875rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.02857em", py: 1.5 }}>Usos restantes</TableCell>
                <TableCell align="center" sx={{ fontWeight: 500, fontSize: "0.875rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.02857em", py: 1.5 }}>Laboratorio</TableCell>
                <TableCell align="center" sx={{ fontWeight: 500, fontSize: "0.875rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.02857em", py: 1.5 }}>Edificio</TableCell>
                <TableCell align="center" sx={{ fontWeight: 500, fontSize: "0.875rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.02857em", py: 1.5 }}>Movible</TableCell>
                <TableCell align="center" sx={{ fontWeight: 500, fontSize: "0.875rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.02857em", py: 1.5, width: 80 }}>Acciones</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filtrados.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} sx={{ textAlign: "center", py: 4, color: "text.secondary" }}>
                    No hay equipos fuera de servicio.
                  </TableCell>
                </TableRow>
              ) : (
                filtrados.map((eq) => (
                  <TableRow key={eq.id} hover sx={{ '&:nth-of-type(even)': { bgcolor: 'grey.50' }, '& .MuiTableCell-root': { borderColor: 'grey.100', py: 2 } }}>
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
      </Box>

      <Box sx={{ display: { xs: "flex", sm: "none" }, flexDirection: "column", gap: 1.5 }}>
        {filtrados.length === 0 ? (
          <Paper variant="outlined" sx={{ p: 3, textAlign: "center", color: "text.secondary", borderRadius: 2, borderColor: 'grey.300' }}>
            No hay equipos fuera de servicio.
          </Paper>
        ) : (
          filtrados.map((eq) => (
            <Card key={eq.id} variant="outlined" sx={{ borderRadius: 2, boxShadow: 1 }}>
              <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 2 }}>
                  <Box>
                    <Typography variant="subtitle1" sx={{ fontWeight: "bold", lineHeight: 1.2 }}>
                      {eq.recurso?.nombre ?? `Equipo #${eq.id}`}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      ID inst. #{eq.id}
                    </Typography>
                  </Box>
                  {completados.includes(eq.id) ? (
                    <Tooltip title="Completado">
                      <IconButton size="small" color="default" disabled>
                        <CheckCircleOutlined sx={{ fontSize: 24 }} />
                      </IconButton>
                    </Tooltip>
                  ) : (
                    <Tooltip title={procesando.includes(eq.id) ? "Procesando..." : "Volver a disponible"}>
                      <IconButton size="small" color="success" onClick={() => handleArreglar(eq)} disabled={procesando.includes(eq.id)}>
                        <BuildCircleOutlined sx={{ fontSize: 24 }} />
                      </IconButton>
                    </Tooltip>
                  )}
                </Box>
                <Grid container spacing={1.5} sx={{ mb: 2 }}>
                  <Grid size={{ xs: 6 }}>
                    <Box sx={{ p: 1.5, bgcolor: 'action.hover', borderRadius: 1.5, height: '100%' }}>
                      <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 0.5 }}>
                        Justificación
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 500, fontStyle: eq.comentario ? 'normal' : 'italic', wordBreak: 'break-word' }}>
                        {eq.comentario || "No especificada"}
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid size={{ xs: 6 }}>
                    <Box sx={{ p: 1.5, bgcolor: 'action.hover', borderRadius: 1.5, height: '100%' }}>
                      <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 0.5 }}>
                        Laboratorio
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 500, lineHeight: 1.3 }}>
                        {eq.laboratorio?.nombre ?? "Sin laboratorio"}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.5 }}>
                        {getEdificioNombre(eq)}
                      </Typography>
                    </Box>
                  </Grid>
                </Grid>
                <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap" }}>
                  <Chip label={`${eq.usosRestantes} usos restantes`} size="small" variant="outlined" sx={{ borderRadius: 1 }} />
                  <Chip
                    label={eq.esMovible ? "Movible" : "No movible"}
                    size="small"
                    color={eq.esMovible ? "primary" : "default"}
                    variant="outlined"
                    sx={{ borderRadius: 1, fontWeight: 500 }}
                  />
                </Stack>
              </CardContent>
            </Card>
          ))
        )}
      </Box>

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