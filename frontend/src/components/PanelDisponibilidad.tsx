import {
  Box,
  Chip,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableRow,
  Typography,
  Alert,
  useTheme,
} from "@mui/material";
import {
  CheckCircle,
  Warning,
  Error as ErrorIcon,
  ScienceOutlined,
  PrecisionManufacturingOutlined,
  Inventory2Outlined,
  Apartment,
} from "@mui/icons-material";
import type { VerificacionDisponibilidad } from "../mocks/disponibilidad";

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
          <Typography variant="body2" sx={{ mt: 1 }}>
            {erroresCriticos.join(" ")}
          </Typography>
        </Alert>
      )}

      {advertencias.length > 0 && !erroresCriticos.length && (
        <Alert severity="warning" icon={<Warning />}>
          <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
            Advertencias de disponibilidad
          </Typography>
          <Typography variant="body2" sx={{ mt: 1 }}>
            {advertencias.join(" ")}
          </Typography>
        </Alert>
      )}

      {esAprobable && erroresCriticos.length === 0 && (
        <Alert severity="success" icon={<CheckCircle />}>
          <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
            Todos los recursos están disponibles
          </Typography>
          <Typography variant="body2" sx={{ mt: 0.5 }}>
            El pedido puede aprobarse con los recursos solicitados.
          </Typography>
        </Alert>
      )}

      {/* Laboratorio */}
      <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
          <Apartment fontSize="small" sx={{ color: "primary.main" }} />
          <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
            Laboratorio
          </Typography>
          <Box sx={{ ml: "auto" }}>
            <Chip
              label={laboratorio.capacidadSuficiente ? "Capacidad OK" : "Capacidad insuficiente"}
              size="small"
              color={laboratorio.capacidadSuficiente ? "success" : "error"}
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
        <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
            <PrecisionManufacturingOutlined fontSize="small" sx={{ color: theme.palette.equipos.main }} />
            <Typography variant="subtitle1" sx={{ fontWeight: 700, color: theme.palette.equipos.main }}>
              Equipos
            </Typography>
          </Box>
          <TableContainer>
            <Table size="small">
              <TableBody>
                {equipos.map((eq) => (
                  <TableRow key={eq.id} sx={{ "&:last-child td": { borderBottom: 0 } }}>
                    <TableCell sx={{ width: 40 }}>
                      {eq.suficiente ? (
                        <CheckCircle fontSize="small" color="success" />
                      ) : (
                        <ErrorIcon fontSize="small" color="error" />
                      )}
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">{eq.nombre}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        {eq.edificio} {eq.esMovible ? "" : "(no movible)"}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Typography variant="body2">
                        Solicitado: <strong>{eq.solicitado}</strong>
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Typography variant="body2">
                        Disponible:{" "}
                        <strong style={{ color: eq.suficiente ? theme.palette.success.main : theme.palette.error.main }}>
                          {eq.disponible}
                        </strong>
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Chip
                        label={eq.suficiente ? "OK" : "Insuficiente"}
                        size="small"
                        color={eq.suficiente ? "success" : "error"}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      )}

      {/* Materiales */}
      {materiales.length > 0 && (
        <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
            <Inventory2Outlined fontSize="small" sx={{ color: theme.palette.materiales.main }} />
            <Typography variant="subtitle1" sx={{ fontWeight: 700, color: theme.palette.materiales.main }}>
              Materiales
            </Typography>
          </Box>
          <TableContainer>
            <Table size="small">
              <TableBody>
                {materiales.map((mat) => (
                  <TableRow key={mat.id} sx={{ "&:last-child td": { borderBottom: 0 } }}>
                    <TableCell sx={{ width: 40 }}>
                      {mat.suficiente ? (
                        <CheckCircle fontSize="small" color="success" />
                      ) : (
                        <ErrorIcon fontSize="small" color="error" />
                      )}
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">{mat.nombre}</Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Typography variant="body2">
                        Solicitado: <strong>{mat.solicitado}</strong>
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Typography variant="body2">
                        Stock:{" "}
                        <strong style={{ color: mat.suficiente ? theme.palette.success.main : theme.palette.error.main }}>
                          {mat.stockActual}
                        </strong>
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Chip
                        label={mat.suficiente ? "OK" : "Stock insuficiente"}
                        size="small"
                        color={mat.suficiente ? "success" : "error"}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      )}

      {/* Reactivos */}
      {reactivos.length > 0 && (
        <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
            <ScienceOutlined fontSize="small" sx={{ color: theme.palette.reactivos.main }} />
            <Typography variant="subtitle1" sx={{ fontWeight: 700, color: theme.palette.reactivos.main }}>
              Reactivos
            </Typography>
          </Box>
          <TableContainer>
            <Table size="small">
              <TableBody>
                {reactivos.map((rea) => (
                  <TableRow key={rea.id} sx={{ "&:last-child td": { borderBottom: 0 } }}>
                    <TableCell sx={{ width: 40 }}>
                      {rea.suficiente ? (
                        <CheckCircle fontSize="small" color="success" />
                      ) : (
                        <ErrorIcon fontSize="small" color="error" />
                      )}
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">{rea.nombre}</Typography>
                      {rea.requierePreparacion && (
                        <Typography variant="caption" color="warning.main">
                          Requiere preparación
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell align="center">
                      <Typography variant="body2">
                        Solicitado: <strong>{rea.solicitado}</strong>
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Typography variant="body2">
                        Stock:{" "}
                        <strong style={{ color: rea.suficiente ? theme.palette.success.main : theme.palette.error.main }}>
                          {rea.stockActual}
                        </strong>
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Chip
                        label={rea.suficiente ? "OK" : "Stock insuficiente"}
                        size="small"
                        color={rea.suficiente ? "success" : "error"}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      )}
    </Stack>
  );
}
