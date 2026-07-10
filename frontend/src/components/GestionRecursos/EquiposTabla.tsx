import { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { AddOutlined, BuildCircleOutlined, DeleteOutlined, EditOutlined, HistoryOutlined } from "@mui/icons-material";
import { Box, Button, Chip, IconButton, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Tooltip, Typography, useMediaQuery, useTheme } from "@mui/material";
import type { EquipoDetallado, Edificio } from "../../types";
import type { Equipo, Recurso, Laboratorio } from "../../utils/transformaciones";
import { EquipoDialog } from "./EquipoDialog";
import { DeleteDialog } from "./DeleteDialog";
import { ConfirmDialog } from "./ConfirmDialog";
import { FiltrosBuscador } from "./FiltrosBuscador";
import { PaginationControls } from "./PaginationControls";

const estadoEquipoConfig: Record<string, { color: "success" | "warning" | "error"; label: string }> = {
  disponible: { color: "success", label: "Disponible" },
  mantenimiento: { color: "warning", label: "Mantenimiento" },
  fuera_servicio: { color: "error", label: "Fuera de servicio" },
};

interface EquiposTablaProps {
  equiposDetallados: EquipoDetallado[];
  recursos: Recurso[];
  laboratorios: Laboratorio[];
  edificios: Edificio[];
  onCrear: (data: Omit<Equipo, "id">) => void;
  onEditar: (id: number, data: Omit<Equipo, "id">, comentario?: string) => void;
  onEliminar: (id: number) => void;
  onCrearConNuevoRecurso: (
    recursoData: Pick<Recurso, "nombre" | "unidad" | "requiere_preparacion"> & { tipo_nombre: string },
    equipoData: Omit<Equipo, "id" | "recurso_id">
  ) => void;
  onArreglarEquipo?: (id: number) => void;
}

function toLocalEquipo(detallado: EquipoDetallado): Equipo {
  return {
    id: detallado.id,
    recurso_id: detallado.recurso?.id ?? 0,
    estado: detallado.estado as Equipo["estado"],
    laboratorio_id: detallado.laboratorio?.id ?? 0,
    es_movible: detallado.esMovible,
    cantidad_usos: detallado.usosRestantes,
  };
}

export function EquiposTabla({ equiposDetallados, recursos, laboratorios, edificios, onCrear, onEditar, onEliminar, onCrearConNuevoRecurso, onArreglarEquipo }: EquiposTablaProps) {
  const navigate = useNavigate();
  const [busqueda, setBusqueda] = useState("");
  const [filtrosEstado, setFiltrosEstado] = useState<string[]>([]);
  const [filtrosLaboratorio, setFiltrosLaboratorio] = useState<string[]>([]);
  const [filtroMovible, setFiltroMovible] = useState<string[]>([]);

  const isMobile = useMediaQuery(useTheme().breakpoints.down("sm"));
  const STORAGE_KEY = "gestionRecursos_equipos";
  const [page, setPage] = useState(() => {
    try { const v = localStorage.getItem(`${STORAGE_KEY}_page`); return v ? Number(v) : 1; } catch { return 1; }
  });
  const [rowsPerPage, setRowsPerPage] = useState(() => {
    try { const v = localStorage.getItem(`${STORAGE_KEY}_rowsPerPage`); return v ? Number(v) : 10; } catch { return 10; }
  });
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Equipo | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<EquipoDetallado | null>(null);
const [arreglarConfirmOpen, setArreglarConfirmOpen] = useState(false);
const [arreglarTarget, setArreglarTarget] = useState<EquipoDetallado | null>(null);

  const filtrosEstadoOpciones = [
    { label: "Disponible", value: "disponible" },
    { label: "Mantenimiento", value: "mantenimiento" },
    { label: "Fuera de servicio", value: "fuera_servicio" },
  ];

  const filtrosLaboratorioOpciones = useMemo(() =>
    laboratorios.map(l => ({ label: l.nombre, value: String(l.id) })),
  [laboratorios]);

  const filtrados = useMemo(() => {
    return equiposDetallados.filter(eq => {
      const nombreRecurso = eq.recurso?.nombre?.toLowerCase() ?? "";
      if (busqueda && !nombreRecurso.includes(busqueda.toLowerCase())) return false;
      if (filtrosEstado.length > 0 && !filtrosEstado.includes(eq.estado)) return false;
      if (filtrosLaboratorio.length > 0 && !filtrosLaboratorio.includes(String(eq.laboratorio?.id ?? 0))) return false;
      if (filtroMovible.length > 0) {
        const soloMovible = filtroMovible.includes("movible") && !filtroMovible.includes("no_movible");
        const soloNoMovible = filtroMovible.includes("no_movible") && !filtroMovible.includes("movible");
        if (soloMovible && !eq.esMovible) return false;
        if (soloNoMovible && eq.esMovible) return false;
      }
      return true;
    });
  }, [equiposDetallados, busqueda, filtrosEstado, filtrosLaboratorio, filtroMovible]);

  if (filtrados.length > 0 && page > Math.ceil(filtrados.length / rowsPerPage)) {
    setPage(1);
  }

  const paginados = useMemo(() => {
    const start = (page - 1) * rowsPerPage;
    return filtrados.slice(start, start + rowsPerPage);
  }, [filtrados, page, rowsPerPage]);

  useEffect(() => { try { localStorage.setItem(`${STORAGE_KEY}_page`, String(page)); } catch { /* ignore */ } }, [page, STORAGE_KEY]);
  useEffect(() => { try { localStorage.setItem(`${STORAGE_KEY}_rowsPerPage`, String(rowsPerPage)); } catch { /* ignore */ } }, [rowsPerPage, STORAGE_KEY]);

  const handleEditar = (eq: EquipoDetallado) => {
    setEditTarget(toLocalEquipo(eq));
    setDialogOpen(true);
  };
  const handleNuevo = () => { setEditTarget(null); setDialogOpen(true); };

  const handleGuardar = async (
    equipoData: Omit<Equipo, "id">,
    id?: number,
    nuevoRecurso?: Pick<Recurso, "nombre" | "unidad" | "requiere_preparacion"> & { tipo_nombre: string },
    comentario?: string
  ) => {
    if (nuevoRecurso) {
      await onCrearConNuevoRecurso(nuevoRecurso, equipoData);
    } else if (id !== undefined) {
      await onEditar(id, equipoData, comentario);
    } else {
      await onCrear(equipoData);
    }
  };

  const recursosCatalogo = recursos.filter(r => r.tipo_nombre === "equipo");

  return (
    <>
      <Box sx={{ display: "flex", flexDirection: { xs: "column", sm: "row" }, justifyContent: "space-between", alignItems: { xs: "stretch", sm: "flex-start" }, mb: 2, gap: 2 }}>
        <FiltrosBuscador
          searchValue={busqueda}
          onSearchChange={setBusqueda}
          searchPlaceholder="Buscar equipo..."
          grupos={[
            {
              titulo: "Estado",
              opciones: filtrosEstadoOpciones,
            },
            {
              titulo: "Laboratorio",
              opciones: filtrosLaboratorioOpciones,
            },
            {
              titulo: "Movilidad",
              opciones: [
                { label: "Movible", value: "movible" },
                { label: "No movible", value: "no_movible" },
              ],
            },
          ]}
          valoresFiltros={[...filtrosEstado, ...filtrosLaboratorio, ...filtroMovible]}
          onFiltroChange={(vals) => {
            const est = vals.filter(v => ["disponible", "mantenimiento", "fuera_servicio"].includes(v));
            const labs = vals.filter(v => !isNaN(Number(v)) && !["movible", "no_movible"].includes(v));
            const mov = vals.filter(v => v === "movible" || v === "no_movible");
            setFiltrosEstado(est);
            setFiltrosLaboratorio(labs);
            setFiltroMovible(mov);
          }}
        />
        <Button variant="outlined" startIcon={<AddOutlined />} onClick={handleNuevo} sx={{ fontWeight: 700, bgcolor: 'white', borderColor: 'grey.300', color: 'primary.main', '&:hover': { bgcolor: 'white', borderColor: 'grey.400' }, width: { xs: "100%", sm: "auto" } }}>
          Nuevo Equipo
        </Button>
      </Box>

      {!isMobile && (
        <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ bgcolor: "white", '& th': { borderBottom: '1px solid', borderBottomColor: 'grey.300' } }}>
                <TableCell sx={{ fontWeight: 600, fontSize: "0.75rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.05em", py: 1.5 }}>Tipo</TableCell>
                <TableCell sx={{ fontWeight: 600, fontSize: "0.75rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.05em", py: 1.5 }}>Estado</TableCell>
                <TableCell sx={{ fontWeight: 600, fontSize: "0.75rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.05em", py: 1.5 }} align="center">Usos restantes</TableCell>
                <TableCell sx={{ fontWeight: 600, fontSize: "0.75rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.05em", py: 1.5 }}>Laboratorio</TableCell>
                <TableCell sx={{ fontWeight: 600, fontSize: "0.75rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.05em", py: 1.5 }}>Edificio</TableCell>
                <TableCell sx={{ fontWeight: 600, fontSize: "0.75rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.05em", py: 1.5 }} align="center">Movible</TableCell>
                <TableCell sx={{ fontWeight: 600, fontSize: "0.75rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.05em", py: 1.5 }} align="right">Acciones</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filtrados.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} sx={{ textAlign: "center", py: 4, color: "text.secondary" }}>
                    Sin equipos registrados.
                  </TableCell>
                </TableRow>
              ) : (
                paginados.map(eq => {
                  const estadoCfg = estadoEquipoConfig[eq.estado];
                  return (
                    <TableRow key={eq.id} hover sx={{ '&:nth-of-type(even)': { bgcolor: 'grey.50' }, '& .MuiTableCell-root': { borderColor: 'grey.100', py: 2 } }}>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          {eq.recurso?.nombre ?? `Recurso ${eq.recurso?.id}`}
                        </Typography>
                        <Typography variant="caption" color="text.disabled">ID inst. #{eq.id}</Typography>
                      </TableCell>
                      <TableCell>
                        <Chip label={estadoCfg.label} size="small" color={estadoCfg.color} variant="outlined" sx={{ fontWeight: 700, borderRadius: 1.5 }} />
                      </TableCell>
                      <TableCell align="center">
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {eq.usosRestantes}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" color="text.secondary">{eq.laboratorio?.nombre ?? "Sin laboratorio"}</Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" color="text.secondary">
                          {eq.laboratorio?.edificio?.nombre ?? (
                            (() => {
                              const lab = laboratorios.find(l => l.id === (eq.laboratorio?.id ?? 0));
                              if (!lab) return "Sin edificio";
                              const ed = edificios.find(e => e.id === lab.edificio_id);
                              return ed?.nombre ?? "Sin edificio";
                            })()
                          )}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        {eq.esMovible
                          ? <Chip label="Sí" size="small" color="primary" variant="outlined" sx={{ fontWeight: 700, borderRadius: 1.5 }} />
                          : <Chip label="No" size="small" variant="outlined" sx={{ fontWeight: 700, borderRadius: 1.5 }} />}
                      </TableCell>
<TableCell align="right">
                        <Box sx={{ display: "flex", gap: 0.5, justifyContent: "flex-end" }}>
                          {eq.estado === "fuera_servicio" && onArreglarEquipo && (
                            <Tooltip title="Volver a disponible">
                              <IconButton size="small" color="success" onClick={() => { setArreglarTarget(eq); setArreglarConfirmOpen(true); }}>
                                <BuildCircleOutlined fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          )}
                          <Tooltip title="Ver historial">
                            <IconButton size="small" color="secondary" onClick={() => navigate(`/equipos/${eq.id}/historial`)}>
                              <HistoryOutlined fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Editar">
                            <IconButton size="small" color="secondary" onClick={() => handleEditar(eq)}>
                              <EditOutlined fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Eliminar">
                            <IconButton size="small" color="error" onClick={() => setDeleteTarget(eq)}>
                              <DeleteOutlined fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </Box>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {isMobile && (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
        {filtrados.length === 0 ? (
          <Paper variant="outlined" sx={{ p: 3, textAlign: "center", color: "text.secondary", borderRadius: 2, borderColor: 'grey.300' }}>
            Sin equipos registrados.
          </Paper>
        ) : (
          paginados.map(eq => {
            const estadoCfg = estadoEquipoConfig[eq.estado];
            const edificioNombre = eq.laboratorio?.edificio?.nombre ?? (
              (() => {
                const lab = laboratorios.find(l => l.id === (eq.laboratorio?.id ?? 0));
                if (!lab) return "Sin edificio";
                const ed = edificios.find(e => e.id === lab.edificio_id);
                return ed?.nombre ?? "Sin edificio";
              })()
            );
            return (
              <Paper key={eq.id} variant="outlined" sx={{ p: 2, borderRadius: 2, borderColor: 'grey.300', boxShadow: 'none' }}>
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 1, mb: 1.25 }}>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>Tipo</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>
                      {eq.recurso?.nombre ?? `Recurso ${eq.recurso?.id}`}
                    </Typography>
                    <Typography variant="caption" color="text.disabled">ID inst. #{eq.id}</Typography>
                  </Box>
                  <Box sx={{ display: "flex", gap: 0.25 }}>
                    <Tooltip title="Ver historial">
                      <IconButton size="small" color="secondary" onClick={() => navigate(`/equipos/${eq.id}/historial`)}>
                        <HistoryOutlined fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Editar">
                      <IconButton size="small" color="primary" onClick={() => handleEditar(eq)}>
                        <EditOutlined fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Eliminar">
                      <IconButton size="small" color="error" onClick={() => setDeleteTarget(eq)}>
                        <DeleteOutlined fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </Box>
                </Box>
                <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 1 }}>
                  <Paper variant="outlined" sx={{ p: 1.25, borderRadius: 1.5, borderColor: 'grey.300', bgcolor: 'grey.50' }}>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>Estado</Typography>
                    <Chip label={estadoCfg.label} size="small" color={estadoCfg.color} variant="outlined" sx={{ mt: 0.5, fontWeight: 700, borderRadius: 1.5 }} />
                  </Paper>
                  <Paper variant="outlined" sx={{ p: 1.25, borderRadius: 1.5, borderColor: 'grey.300', bgcolor: 'grey.50' }}>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>Usos restantes</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700, mt: 0.5 }}>{eq.usosRestantes}</Typography>
                  </Paper>
                  <Paper variant="outlined" sx={{ p: 1.25, borderRadius: 1.5, borderColor: 'grey.300', bgcolor: 'grey.50', gridColumn: '1 / -1' }}>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>Ubicación</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700, mt: 0.5 }}>
                      {eq.laboratorio?.nombre ?? "Sin laboratorio"} · {edificioNombre}
                    </Typography>
                  </Paper>
                  <Paper variant="outlined" sx={{ p: 1.25, borderRadius: 1.5, borderColor: 'grey.300', bgcolor: 'grey.50', gridColumn: '1 / -1' }}>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>Movible</Typography>
                    {eq.esMovible
                      ? <Chip label="Sí" size="small" color="primary" variant="outlined" sx={{ mt: 0.5, fontWeight: 700, borderRadius: 1.5 }} />
                      : <Chip label="No" size="small" variant="outlined" sx={{ mt: 0.5, fontWeight: 700, borderRadius: 1.5 }} />}
                  </Paper>
                </Box>
              </Paper>
            );
          })
        )}
      </Box>
      )}

      <PaginationControls count={filtrados.length} page={page} rowsPerPage={rowsPerPage} onPageChange={setPage} onRowsPerPageChange={setRowsPerPage} label="Equipos por página" />

      <EquipoDialog
        open={dialogOpen}
        equipo={editTarget}
        recursos={recursosCatalogo}
        laboratorios={laboratorios}
        onClose={() => setDialogOpen(false)}
        onGuardar={handleGuardar}
      />

      <DeleteDialog
        open={!!deleteTarget}
        nombre={deleteTarget ? (deleteTarget.recurso?.nombre ?? "Equipo") + ` #${deleteTarget.id}` : ""}
        onConfirm={() => { if (deleteTarget) { onEliminar(deleteTarget.id); setDeleteTarget(null); } }}
        onClose={() => setDeleteTarget(null)}
      />

      <ConfirmDialog
        open={arreglarConfirmOpen}
        titulo="Volver a disponible"
        mensaje={`¿Seguro que querés volver a poner disponible el equipo "${arreglarTarget ? (arreglarTarget.recurso?.nombre ?? `Equipo #${arreglarTarget.id}`) : ""}"?`}
        icono={<BuildCircleOutlined color="success" />}
        botonConfirmar="Confirmar"
        colorConfirmar="success"
        onConfirm={() => {
          if (arreglarTarget && onArreglarEquipo) {
            onArreglarEquipo(arreglarTarget.id);
          }
          setArreglarConfirmOpen(false);
          setArreglarTarget(null);
        }}
        onClose={() => setArreglarConfirmOpen(false)}
      />
    </>
  );
}