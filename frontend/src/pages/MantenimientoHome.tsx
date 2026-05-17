import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Container,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import { apiPedidos, type PedidoResponse } from "../services/api";

export function MantenimientoHome() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [pedidos, setPedidos] = useState<PedidoResponse[]>([]);

  useEffect(() => {
    const fetchPedidos = async () => {
      try {
        setLoading(true);
        const response = await apiPedidos.getAll({ page: 1, limit: 100, estado: "Aceptado" });
        setPedidos(response.data);
      } catch (error) {
        console.error("Error fetching accepted pedidos:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchPedidos();
  }, []);

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ textAlign: "center", mb: 5 }}>
        <Typography variant="h3" component="h1" gutterBottom>
          Panel de Mantenimiento
        </Typography>
        <Typography variant="h6" color="text.secondary">
          Listado de pedidos aceptados con tareas de preparación pendientes.
        </Typography>
      </Box>

      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
          <CircularProgress />
        </Box>
      ) : pedidos.length === 0 ? (
        <Paper variant="outlined" sx={{ p: 4, textAlign: "center" }}>
          <Typography variant="h6">No hay pedidos aceptados para preparar.</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            Cuando haya pedidos con estado Aceptado, se mostrarán aquí para que pueda ver las tareas asignadas.
          </Typography>
        </Paper>
      ) : (
        <TableContainer component={Paper} elevation={2}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>ID</TableCell>
                <TableCell>Profesor</TableCell>
                <TableCell>Fecha</TableCell>
                <TableCell>Laboratorio</TableCell>
                <TableCell>Jornada</TableCell>
                <TableCell align="right">Acciones</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {pedidos.map((pedido) => (
                <TableRow key={pedido.id} hover>
                  <TableCell>{pedido.id}</TableCell>
                  <TableCell>{pedido.docente.nombre}</TableCell>
                  <TableCell>{pedido.fecha}</TableCell>
                  <TableCell>{pedido.laboratorio.nombre}</TableCell>
                  <TableCell>
                    <Chip label={pedido.jornada} size="small" />
                  </TableCell>
                  <TableCell align="right">
                    <Button
                      size="small"
                      variant="contained"
                      onClick={() => navigate(`/pedidos/${pedido.id}/tareas`)}
                    >
                      Ver tareas
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Container>
  );
}
