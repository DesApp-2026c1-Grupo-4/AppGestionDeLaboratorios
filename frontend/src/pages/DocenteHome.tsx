import { useNavigate } from "react-router-dom";
import { Box, Button, Card, CardContent, Container, Typography } from "@mui/material";
import { ArrowBack } from "@mui/icons-material";

export function DocenteHome() {
  const navigate = useNavigate();

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Button
        startIcon={<ArrowBack />}
        onClick={() => { localStorage.removeItem('user'); navigate('/'); }}
        sx={{ mb: 3 }}
      >
        Volver al login
      </Button>
      <Box sx={{ textAlign: "center", mb: 5 }}>
        <Typography variant="h3" component="h1" gutterBottom>
          Sistema de Pedidos de Laboratorio
        </Typography>
        <Typography variant="h6" color="text.secondary">
          Universidad Nacional de Hurlingham
        </Typography>
      </Box>

      <Box
        sx={{
          display: "grid",
          gap: 4,
          gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
        }}
      >
        <Card
          sx={{
            p: 3,
            cursor: "pointer",
            transition: "transform 0.2s, boxShadow 0.2s",
            "&:hover": { transform: "translateY(-4px)", boxShadow: 4 },
          }}
          onClick={() => navigate("/docente/nuevo")}
        >
          <CardContent>
            <Typography variant="h4" component="div" sx={{ mb: 2 }}>
              📋 Nuevo Pedido
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Solicitar recursos de laboratorio para una fecha específica.
            </Typography>
          </CardContent>
        </Card>

        <Card
          sx={{
            p: 3,
            cursor: "pointer",
            transition: "transform 0.2s, boxShadow 0.2s",
            "&:hover": { transform: "translateY(-4px)", boxShadow: 4 },
          }}
          onClick={() => navigate("/docente/mis-pedidos")}
        >
          <CardContent>
            <Typography variant="h4" component="div" sx={{ mb: 2 }}>
              📊 Mis Pedidos
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Consultar y dar seguimiento a los pedidos realizados.
            </Typography>
          </CardContent>
        </Card>
      </Box>
    </Container>
  );
}
