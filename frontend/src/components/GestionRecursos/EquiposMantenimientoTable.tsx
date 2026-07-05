import { useState, useMemo } from "react";
import { CheckCircleOutline } from "@mui/icons-material";
import { Box, Chip, IconButton, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Tooltip, Typography } from "@mui/material";
import type { EquipoDetallado, Edificio } from "../../types";
import type { Laboratorio } from "../../utils/transformaciones";
import { DeleteDialog } from "./DeleteDialog";
import { DisponibleDialog } from "./DisponibleDialog";
import { FiltrosBuscador } from "./FiltrosBuscador";

interface EquiposMantenimientoTableProps {
  equiposDetallados: EquipoDetallado[];
  laboratorios: Laboratorio[];
  edificios: Edificio[];
  onArreglarEquipo: (id: number) => void;
}

const estadoEquipoConfig: Record<string, { color: "success" | "warning" | "error"; label: string }> = {
  disponible: { color: "success", label: "Disponible" },
  mantenimiento: { color: "warning", label: "Mantenimiento" },
  fuera_servicio: { color: "error", label: "Fuera de servicio" },
};

export function EquiposMantenimientoTable({ equiposDetallados, laboratorios, edificios, onArreglarEquipo }: EquiposMantenimientoTableProps) {
  const [busqueda, setBusqueda] = useState("");
  const [filtrosLaboratorio, setFiltrosLaboratorio] = useState<string[]>([]);
  const [filtroMovible, setFiltroMovible] = useState<string[]>([]);
  const [arreglarTarget, setArreglarTarget] = useState<EquipoDetallado | null>(null);

  const filtrosLaboratorioOpciones = useMemo(() =>
    laboratorios.map(l => ({ label: l.nombre, value: String(l.id) })),
  [laboratorios]);

  const filtrados = useMemo(() => {
    return equiposDetallados.filter(eq => {
      const nombreRecurso = eq.recurso?.nombre?.toLowerCase() ?? "";
      if (busqueda && !nombreRecurso.includes(busqueda.toLowerCase())) return false;
      if (filtrosLaboratorio.length > 0 && !filtrosLaboratorio.includes(String(eq.laboratorio?.id ?? 0))) return false;
      if (filtroMovible.length > 0) {
        const soloMovible = filtroMovible.includes("movible") && !filtroMovible.includes("no_movible");
        const soloNoMovible = filtroMovible.includes("no_movible") && !filtroMovible.includes("movible");
        if (soloMovible && !eq.esMovible) return false;
        if (soloNoMovible && eq.esMovible) return false;
      }
      return true;
    });
  }, [equiposDetallados, busqueda, filtrosLaboratorio, filtroMovible]);

  return (
    <>
      <Box sx={{ display: "flex", flexDirection: { xs: "column", sm: "row" }, justifyContent: "space-between", alignItems: { xs: "stretch", sm: "flex-start" }, mb: 2, gap: 2 }}>
        <FiltrosBuscador
          searchValue={busqueda}
          onSearchChange={setBusqueda}
          searchPlaceholder="Buscar equipo..."
          grupos={[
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
          valoresFiltros={[...filtrosLaboratorio, ...filtroMovible]}
          onFiltroChange={(vals) => {
            const labs = vals.filter(v => !isNaN(Number(v)) && !["movible", "no_movible"].includes(v));
            const mov = vals.filter(v => v === "movible" || v === "no_movible");
            setFiltrosLaboratorio(labs);
            setFiltroMovible(mov);
          }}
        />
      </Box>

      {/* Desktop: table */}
      <Box sx={{ display: { xs: "none", sm: "block" } }}>
        <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ bgcolor: "grey.50" }}>
                <TableCell sx={{ fontWeight: 600 }}>Tipo</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Estado</TableCell>
                <TableCell sx={{ fontWeight: 600 }} align="center">Usos restantes</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Laboratorio</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Edificio</TableCell>
                <TableCell sx={{ fontWeight: 600 }} align="center">Movible</TableCell>
                <TableCell sx={{ fontWeight: 600 }} align="right">Acciones</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filtrados.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} sx={{ textAlign: "center", py: 4, color: "text.secondary" }}>
                    Sin equipos fuera de servicio.
                  </TableCell>
                </TableRow>
              ) : (
                filtrados.map(eq => {
                  const estadoCfg = estadoEquipoConfig[eq.estado];
                  return (
                    <TableRow key={eq.id} hover>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          {eq.recurso?.nombre ?? `Recurso ${eq.recurso?.id}`}
                        </Typography>
                        <Typography variant="caption" color="text.disabled">ID inst. #{eq.id}</Typography>
                      </TableCell>
                      <TableCell>
                        <Chip label={estadoCfg.label} size="small" color={estadoCfg.color} />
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
                          ? <Chip label="Sí" size="small" color="primary" variant="outlined" />
                          : <Chip label="No" size="small" variant="outlined" />}
                      </TableCell>
                      <TableCell align="right">
                        <Box sx={{ display: "flex", gap: 0.5, justifyContent: "flex-end" }}>
                          {eq.estado === "fuera_servicio" && (
                            <Tooltip title="Volver a disponible">
                              <IconButton size="small" color="success" onClick={() => setArreglarTarget(eq)}>
                                <CheckCircleOutline fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          )}
                        </Box>
                      </TableCell>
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
        {filtrados.length === 0 ? (
          <Paper variant="outlined" sx={{ p: 3, textAlign: "center", color: "text.secondary" }}>
            Sin equipos fuera de servicio.
          </Paper>
        ) : (
          filtrados.map(eq => {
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
              <Paper key={eq.id} variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 1 }}>
                  <Box>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      {eq.recurso?.nombre ?? `Recurso ${eq.recurso?.id}`}
                    </Typography>
                    <Typography variant="caption" color="text.disabled">ID inst. #{eq.id}</Typography>
                  </Box>
                  <Box sx={{ display: "flex", gap: 0.25 }}>
                    {eq.estado === "fuera_servicio" && (
                      <Tooltip title="Volver a disponible">
                        <IconButton size="small" color="success" onClick={() => setArreglarTarget(eq)}>
                          <CheckCircleOutline fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    )}
                  </Box>
                </Box>
                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, alignItems: "center" }}>
                  <Chip label={estadoCfg.label} size="small" color={estadoCfg.color} />
                  <Chip label={`${eq.usosRestantes} usos`} size="small" variant="outlined" />
                  <Typography variant="caption" color="text.secondary">
                    {eq.laboratorio?.nombre ?? "Sin laboratorio"} · {edificioNombre}
                  </Typography>
                  {eq.esMovible
                    ? <Chip label="Movible" size="small" color="primary" variant="outlined" />
                    : <Chip label="No movible" size="small" variant="outlined" />}
                </Box>
              </Paper>
            );
          })
        )}
      </Box>

      <DisponibleDialog
        open={!!arreglarTarget}
        nombre={arreglarTarget ? (arreglarTarget.recurso?.nombre ?? "Equipo") + ` #${arreglarTarget.id}` : ""}
        onConfirm={() => { if (arreglarTarget) { onArreglarEquipo(arreglarTarget.id); setArreglarTarget(null); } }}
        onClose={() => setArreglarTarget(null)}
      />
    </>
  );
}
