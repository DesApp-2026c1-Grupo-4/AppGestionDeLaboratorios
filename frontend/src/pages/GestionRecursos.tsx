import {
  ApartmentOutlined,
  BiotechOutlined,
  Inventory2Outlined,
  MeetingRoomOutlined,
  PrecisionManufacturingOutlined,
  ScienceOutlined,
} from "@mui/icons-material";
import {
  Box,
  Breadcrumbs,
  Chip,
  CircularProgress,
  Paper,
  Tab,
  Tabs,
  Typography,
} from "@mui/material";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { RecursosTabla as RecursosTablaComp, EquiposTabla as EquiposTablaComp, LaboratoriosTabla as LaboratoriosTablaComp, EdificiosTabla as EdificiosTablaComp, HistorialEquipoDialog } from "../components/GestionRecursos";
import { useGestionRecursos } from "../hooks/useGestionRecursos";

const TABS = [
  { label: "Materiales",        icon: <Inventory2Outlined fontSize="small" />            },
  { label: "Reactivos",         icon: <ScienceOutlined fontSize="small" />               },
  { label: "Sust. básicas",     icon: <BiotechOutlined fontSize="small" />               },
  { label: "Equipos",           icon: <PrecisionManufacturingOutlined fontSize="small" />},
  { label: "Laboratorios",      icon: <MeetingRoomOutlined fontSize="small" />           },
  { label: "Edificios",         icon: <ApartmentOutlined fontSize="small" />             },
] as const;

const STORAGE_KEY = "gestionRecursos_tab";

export function GestionRecursos() {
  const navigate = useNavigate();
  const [tab, setTab] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? Math.min(Number(saved), TABS.length - 1) : 0;
  });
  const [historialEquipoId, setHistorialEquipoId] = useState<number | null>(null);
  const [historialEquipoNombre, setHistorialEquipoNombre] = useState("");

  const handleTabChange = (_: unknown, v: number) => {
    setTab(v);
    localStorage.setItem(STORAGE_KEY, String(v));
  };

  const {
    loading,
    inicializar,
    recursos,
    stock,
    equiposDetallados,
    laboratorios,
    edificios,
    crearRecurso,
    editarRecurso,
    eliminarRecurso,
    actualizarStock,
    crearEquipo,
    editarEquipo,
    eliminarEquipo,
    crearEquipoConNuevoRecurso,
    crearLaboratorio,
    editarLaboratorio,
    eliminarLaboratorio,
    crearEdificio,
    editarEdificio,
    eliminarEdificio,
  } = useGestionRecursos();

  useEffect(() => {
    void inicializar();
  }, [inicializar]);

  const counts = [
    recursos.filter(r => r.tipo_nombre === "material").length,
    recursos.filter(r => r.tipo_nombre === "reactivo").length,
    recursos.filter(r => r.tipo_nombre === "sustancia_basica").length,
    equiposDetallados.length,
    laboratorios.length,
    edificios.length,
  ];

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "50vh" }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 1100, mx: "auto", px: { xs: 2, sm: 3 }, py: 4 }}>
      <Breadcrumbs sx={{ mb: 2 }}>
        <Typography
          color="inherit"
          sx={{ cursor: "pointer", "&:hover": { textDecoration: "underline" } }}
          onClick={() => navigate("/")}
        >
          Inicio
        </Typography>
        <Typography color="text.primary">Gestión de recursos</Typography>
      </Breadcrumbs>

      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" sx={{ fontWeight: 700 }}>
          Gestión de recursos
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          Administrá materiales, reactivos, sustancias básicas, equipos y laboratorios del sistema.
        </Typography>
      </Box>

      <Paper variant="outlined" sx={{ borderRadius: 2, overflow: "hidden" }}>
        <Box sx={{ borderBottom: "1px solid", borderColor: "divider" }}>
          <Tabs
            value={tab}
            onChange={handleTabChange}
            variant="scrollable"
            scrollButtons="auto"
          >
            {TABS.map((t, i) => (
              <Tab
                key={t.label}
                label={
                  <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
                    {t.icon}
                    {t.label}
                    <Chip
                      label={counts[i]}
                      size="small"
                      sx={{ height: 18, fontSize: "0.65rem", ml: 0.5 }}
                    />
                  </Box>
                }
              />
            ))}
          </Tabs>
        </Box>

        <Box sx={{ p: 3 }}>
          {tab === 0 && (
            <RecursosTablaComp
              tipoId="material"
              recursos={recursos}
              stock={stock}
              edificios={edificios}
              onCrear={crearRecurso}
              onEditar={editarRecurso}
              onEliminar={eliminarRecurso}
              onStock={actualizarStock}
              onHistorial={(recursoId) => navigate(`/historial/${recursoId}`)}
            />
          )}
          {tab === 1 && (
            <RecursosTablaComp
              tipoId="reactivo"
              recursos={recursos}
              stock={stock}
              edificios={edificios}
              onCrear={crearRecurso}
              onEditar={editarRecurso}
              onEliminar={eliminarRecurso}
              onStock={actualizarStock}
              onHistorial={(recursoId) => navigate(`/historial/${recursoId}`)}
            />
          )}
          {tab === 2 && (
            <RecursosTablaComp
              tipoId="sustancia_basica"
              recursos={recursos}
              stock={stock}
              edificios={edificios}
              onCrear={crearRecurso}
              onEditar={editarRecurso}
              onEliminar={eliminarRecurso}
              onStock={actualizarStock}
              onHistorial={(recursoId) => navigate(`/historial/${recursoId}`)}
            />
          )}
          {tab === 3 && (
            <EquiposTablaComp
              equiposDetallados={equiposDetallados}
              recursos={recursos}
              laboratorios={laboratorios}
              edificios={edificios}
              onCrear={crearEquipo}
              onEditar={editarEquipo}
              onEliminar={eliminarEquipo}
              onCrearConNuevoRecurso={crearEquipoConNuevoRecurso}
              onHistorial={(id, nombre) => { setHistorialEquipoId(id); setHistorialEquipoNombre(nombre); }}
            />
          )}
          {tab === 4 && (
            <LaboratoriosTablaComp
              laboratorios={laboratorios}
              edificios={edificios}
              onCrear={crearLaboratorio}
              onEditar={editarLaboratorio}
              onEliminar={eliminarLaboratorio}
            />
          )}
          {tab === 5 && (
            <EdificiosTablaComp
              edificios={edificios}
              onCrear={crearEdificio}
              onEditar={editarEdificio}
              onEliminar={eliminarEdificio}
            />
          )}
        </Box>
      </Paper>

      <HistorialEquipoDialog
        open={historialEquipoId !== null}
        equipoId={historialEquipoId ?? 0}
        equipoNombre={historialEquipoNombre}
        onClose={() => setHistorialEquipoId(null)}
      />
    </Box>
  );
}
