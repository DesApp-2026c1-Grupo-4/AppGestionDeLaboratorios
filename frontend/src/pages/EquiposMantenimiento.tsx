import { useEffect } from "react";
import { Box, CircularProgress, Container, Typography } from "@mui/material";
import { PrecisionManufacturingOutlined } from "@mui/icons-material";
import { EquiposMantenimientoTable } from "../components/GestionRecursos";
import { useEquiposMantenimiento } from "../hooks/useEquiposMantenimiento";

export function EquiposMantenimiento() {
  const { loading, equiposFiltrados, laboratorios, edificios, arreglarEquipo, inicializar, procesando, completados } =
    useEquiposMantenimiento();

  useEffect(() => {
    void inicializar();
  }, [inicializar]);

  return (
    <Box sx={{ minHeight: "100vh", backgroundColor: "background.default", py: 5 }}>
      <Container maxWidth="lg">
        {loading ? (
          <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
            <CircularProgress />
          </Box>
        ) : (
          <>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 4 }}>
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
            <EquiposMantenimientoTable
              equiposDetallados={equiposFiltrados}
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