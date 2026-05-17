import { Navigate, useNavigate } from "react-router-dom";
import { Box, Button, Container, Typography } from "@mui/material";
import { ArrowBack } from "@mui/icons-material";
import { ListaPedidos } from "./ListaPedidos";
import { getCurrentUser } from "../utils/auth";

export function MisPedidos() {
  const navigate = useNavigate();
  const user = getCurrentUser();

  if (!user || user.role !== "Docente" || !user.docenteId) {
    return <Navigate to="/login" replace />;
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Button startIcon={<ArrowBack />} onClick={() => navigate("/docente")} sx={{ mb: 3 }}>
        Volver
      </Button>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4">Mis pedidos</Typography>
      </Box>
      <ListaPedidos docenteId={user.docenteId} title={`Mis pedidos de ${user.docenteNombre ?? "Docente"}`} />
    </Container>
  );
}
