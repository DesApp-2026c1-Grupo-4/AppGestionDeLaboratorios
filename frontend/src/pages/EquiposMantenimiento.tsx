import { useState, useEffect, useMemo } from "react";
import { Box, CircularProgress, Container, Typography } from "@mui/material";
import { PrecisionManufacturingOutlined } from "@mui/icons-material";
import { EquiposMantenimientoTable } from "../components/GestionRecursos";
import { TablaHeader } from "../components/TablaHeader";
import { useEquiposMantenimiento } from "../hooks/useEquiposMantenimiento";

export function EquiposMantenimiento() {
  const { loading, equiposFiltrados, laboratorios, edificios, arreglarEquipo, inicializar, procesando, completados } =
    useEquiposMantenimiento();

  const [busqueda, setBusqueda] = useState("");

  useEffect(() => {
    void inicializar();
  }, [inicializar]);

  const datosFiltrados = useMemo(() => {
    if (!busqueda.trim()) return equiposFiltrados;
    const q = busqueda.toLowerCase();
    return equiposFiltrados.filter((eq) => {
      const nombre = eq.recurso?.nombre?.toLowerCase() ?? "";
      const comentario = eq.comentario?.toLowerCase() ?? "";
      const laboratorio = eq.laboratorio?.nombre?.toLowerCase() ?? "";
      return nombre.includes(q) || comentario.includes(q) || laboratorio.includes(q);
    });
  }, [equiposFiltrados, busqueda]);

  return (
    <Box sx={{ minHeight: "100vh", backgroundColor: "background.default", py: 5 }}>
      <Container maxWidth="lg">
        {loading ? (
          <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
            <CircularProgress />
          </Box>
        ) : (
          <>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 3 }}>
              <PrecisionManufacturingOutlined color="primary" sx={{ fontSize: 28 }} />
              <Box>
                <Typography variant="h5" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
                  Equipos
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
                  Equipos fuera de servicio. Podés restaurar su disponibilidad cuando el servicio técnico esté completo.
                </Typography>
              </Box>
            </Box>
            <TablaHeader
              busqueda={busqueda}
              onBusquedaChange={setBusqueda}
              placeholder="Buscar por equipo, comentario o laboratorio..."
              hayFiltrosActivos={false}
              haySortActivo={false}
              mostrarFiltrar={false}
              mostrarOrdenar={false}
              mostrarCrear={false}
              onLimpiarTodo={() => setBusqueda("")}
            />
            <EquiposMantenimientoTable
              equiposDetallados={datosFiltrados}
              laboratorios={laboratorios}
              edificios={edificios}
              onArreglarEquipo={arreglarEquipo}
              procesando={procesando}
              completados={completados}
            />
          </>
        )}
      </Container>
    </Box>
  );
}