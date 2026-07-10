import { useEffect } from "react";
import { Box, CircularProgress, Typography } from "@mui/material";
import { PrecisionManufacturingOutlined } from "@mui/icons-material";
import { EquiposMantenimientoTable } from "../components/GestionRecursos";
import { useEquiposMantenimiento } from "../hooks/useEquiposMantenimiento";

export function EquiposMantenimiento() {
  const { loading, equiposFiltrados, laboratorios, edificios, arreglarEquipo, inicializar, procesando, completados } =
    useEquiposMantenimiento();

  useEffect(() => {
    void inicializar();
  }, [inicializar]);

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "50vh" }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 1100, mx: "auto", px: { xs: 2, sm: 3 }, py: 4 }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 3 }}>
        <PrecisionManufacturingOutlined color="primary" sx={{ fontSize: 28 }} />
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
            Equipos en mantenimiento
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
            Equipos fuera de servicio. Podés volver a ponerlos disponibles cuando el mantenimiento esté completo.
          </Typography>
        </Box>
      </Box>
      <EquiposMantenimientoTable
        equiposDetallados={equiposFiltrados}
        laboratorios={laboratorios}
        edificios={edificios}
        onArreglarEquipo={arreglarEquipo}
        procesando={procesando}
        completados={completados}
      />
    </Box>
  );
}