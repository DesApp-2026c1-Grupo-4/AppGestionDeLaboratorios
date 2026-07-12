import {
  Box,
  Chip,
  Paper,
  Stack,
  Typography,
  Alert,
  useTheme,
} from "@mui/material";
import {
  CheckCircleOutlined,
  WarningOutlined,
  ErrorOutlined as ErrorIcon,
  ScienceOutlined,
  PrecisionManufacturingOutlined,
  Inventory2Outlined,
  ApartmentOutlined,
} from "@mui/icons-material";
import type { VerificacionDisponibilidad } from "../../types";
import { formatearCantidad } from "../../utils/formatearCantidad";

interface PanelDisponibilidadProps {
  verificacion: VerificacionDisponibilidad;
}

export function PanelDisponibilidad({ verificacion }: PanelDisponibilidadProps) {
  const theme = useTheme();
  const { laboratorio, equipos, materiales, reactivos, esAprobable, erroresCriticos, advertencias } =
    verificacion;

  return (
    <Stack spacing={3}>
      {erroresCriticos.length > 0 && (
        <Alert severity="error" icon={<ErrorIcon />}>
          <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
            El pedido no puede aprobarse en su estado actual
          </Typography>
          <Box sx={{ mt: 1, display: "flex", flexDirection: "column", gap: 0.5 }}>
            {erroresCriticos.map((err, idx) => (
              <Typography key={idx} variant="body2">
                • {err}
              </Typography>
            ))}
          </Box>
        </Alert>
      )}

      {advertencias.length > 0 && !erroresCriticos.length && (
        <Alert severity="warning" icon={<WarningOutlined />}>
          <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
            Advertencias de disponibilidad
          </Typography>
          <Box sx={{ mt: 1, display: "flex", flexDirection: "column", gap: 0.5 }}>
            {advertencias.map((adv, idx) => (
              <Typography key={idx} variant="body2">
                • {adv}
              </Typography>
            ))}
          </Box>
        </Alert>
      )}

      {esAprobable && erroresCriticos.length === 0 && (
        <Alert severity="success" icon={<CheckCircleOutlined />}>
          <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
            Todos los recursos están disponibles
          </Typography>
          <Typography variant="body2" sx={{ mt: 0.5 }}>
            El pedido puede aprobarse con los recursos solicitados.
          </Typography>
        </Alert>
      )}

      {/* Laboratorio */}
      <Paper 
        variant="outlined" 
        sx={{ 
          p: 2, 
          borderRadius: 2,
          borderColor: laboratorio.capacidadSuficiente ? 'grey.300' : theme.palette.error.main,
          bgcolor: laboratorio.capacidadSuficiente ? "transparent" : "error.lighter"
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
          <ApartmentOutlined fontSize="small" sx={{ color: "primary.main" }} />
          <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'primary.main' }}>
            Laboratorio
          </Typography>
          <Box sx={{ ml: "auto" }}>
            <Chip
              label={laboratorio.capacidadSuficiente ? "Capacidad OK" : "Capacidad insuficiente"}
              size="small"
              color={laboratorio.capacidadSuficiente ? "success" : "error"}
              variant="outlined"
              sx={{ borderRadius: 1.5, borderColor: 'grey.300' }}
            />
          </Box>
        </Box>
        <Box sx={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 1 }}>
          <Typography variant="body2">
            <strong>{laboratorio.nombre || "Sin seleccionar"}</strong>
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Capacidad: {laboratorio.capacidadMaxima} alumnos
          </Typography>
        </Box>
      </Paper>

      {/* Equipos */}
      {equipos.length > 0 && (
        <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, borderColor: 'grey.300' }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
            <PrecisionManufacturingOutlined fontSize="small" sx={{ color: theme.palette.equipos.main }} />
            <Typography variant="subtitle1" sx={{ fontWeight: 700, color: theme.palette.equipos.main }}>
              Equipos
            </Typography>
          </Box>
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2 }}>
            {equipos.map((eq) => (
              <Box key={eq.id} sx={{ flex: "1 1 calc(25% - 16px)", minWidth: 180, p: 1.5, borderRadius: 1, border: "1px solid", borderColor: eq.suficiente ? "grey.300" : "error.light", bgcolor: eq.suficiente ? "transparent" : "error.lighter" }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
                  {eq.suficiente ? (
                    <CheckCircleOutlined fontSize="small" color="success" />
                  ) : (
                    <ErrorIcon fontSize="small" color="error" />
                  )}
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>{eq.nombre}</Typography>
                </Box>
                <Typography variant="caption" sx={{ color: "text.secondary", display: "block" }}>
                  {eq.edificio} {eq.esMovible ? "" : "(no movible)"}
                </Typography>
                <Box sx={{ display: "flex", justifyContent: "space-between", mt: 1, alignItems: "center" }}>
                  <Typography variant="caption">
                    Solicitado: <strong>{formatearCantidad(eq.solicitado)}</strong>
                  </Typography>
                  <Typography variant="caption" sx={{ color: eq.suficiente ? theme.palette.success.main : theme.palette.error.main }}>
                    Disponible sin reserva: <strong>{formatearCantidad(eq.disponible)}</strong>
                  </Typography>
                </Box>
              </Box>
            ))}
          </Box>
        </Paper>
      )}

      {/* Materiales */}
      {materiales.length > 0 && (
        <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, borderColor: 'grey.300' }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
            <Inventory2Outlined fontSize="small" sx={{ color: theme.palette.materiales.main }} />
            <Typography variant="subtitle1" sx={{ fontWeight: 700, color: theme.palette.materiales.main }}>
              Materiales
            </Typography>
          </Box>
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2 }}>
            {materiales.map((mat) => (
              <Box key={mat.id} sx={{ flex: "1 1 calc(25% - 16px)", minWidth: 180, p: 1.5, borderRadius: 1, border: "1px solid", borderColor: mat.suficiente ? "grey.300" : "error.light", bgcolor: mat.suficiente ? "transparent" : "error.lighter" }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
                  {mat.suficiente ? (
                    <CheckCircleOutlined fontSize="small" color="success" />
                  ) : (
                    <ErrorIcon fontSize="small" color="error" />
                  )}
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>{mat.nombre}</Typography>
                </Box>
                <Box sx={{ display: "flex", justifyContent: "space-between", mt: 1, alignItems: "center" }}>
                  <Typography variant="caption">
                    Solicitado: <strong>{formatearCantidad(mat.solicitado)}</strong>
                  </Typography>
                  <Typography variant="caption" sx={{ color: mat.suficiente ? theme.palette.success.main : theme.palette.error.main }}>
                    Disponible sin reserva: <strong>{formatearCantidad(mat.stockActual)}</strong>
                  </Typography>
                </Box>
              </Box>
            ))}
          </Box>
        </Paper>
      )}

      {/* Reactivos */}
      {reactivos.length > 0 && (
        <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, borderColor: 'grey.300' }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
            <ScienceOutlined fontSize="small" sx={{ color: theme.palette.reactivos.main }} />
            <Typography variant="subtitle1" sx={{ fontWeight: 700, color: theme.palette.reactivos.main }}>
              Reactivos
            </Typography>
          </Box>
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2 }}>
            {reactivos.map((rea) => (
              <Box key={rea.id} sx={{ flex: "1 1 calc(25% - 16px)", minWidth: 180, p: 1.5, borderRadius: 1, border: "1px solid", borderColor: rea.suficiente ? "grey.300" : "error.light", bgcolor: rea.suficiente ? "transparent" : "error.lighter" }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
                  {rea.suficiente ? (
                    <CheckCircleOutlined fontSize="small" color="success" />
                  ) : (
                    <ErrorIcon fontSize="small" color="error" />
                  )}
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>{rea.nombre}</Typography>
                </Box>
                {rea.requierePreparacion && (
                  <Typography variant="caption" sx={{ color: "warning.main", display: "block" }}>
                    Requiere preparación
                  </Typography>
                )}
                <Box sx={{ display: "flex", justifyContent: "space-between", mt: 1, alignItems: "center" }}>
                  <Typography variant="caption">
                    Solicitado: <strong>{formatearCantidad(rea.solicitado)}</strong>
                  </Typography>
                  <Typography variant="caption" sx={{ color: rea.suficiente ? theme.palette.success.main : theme.palette.error.main }}>
                    Disponible sin reserva: <strong>{formatearCantidad(rea.stockActual)}</strong>
                  </Typography>
                </Box>
              </Box>
            ))}
          </Box>
        </Paper>
      )}
    </Stack>
  );
}
