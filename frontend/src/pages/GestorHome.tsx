import { useNavigate } from "react-router-dom";
import { Box, Card, CardContent, Container, Typography, Button } from "@mui/material";
import { ArrowBack } from "@mui/icons-material";

export function GestorHome() {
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
          Panel de Gestión
        </Typography>
        <Typography variant="h6" color="text.secondary">
          Acceda a las funciones principales de administración y control.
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
          sx={{ p: 3, cursor: "pointer", transition: "transform 0.2s, boxShadow 0.2s", "&:hover": { transform: "translateY(-4px)", boxShadow: 4 } }}
          onClick={() => navigate("/nuevo-pedido")}
        >
          <CardContent>
            <Typography variant="h5" gutterBottom>
              📋 Nuevo Pedido
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Crear un nuevo pedido para laboratorio.
            </Typography>
          </CardContent>
        </Card>

        <Card
          sx={{ p: 3, cursor: "pointer", transition: "transform 0.2s, boxShadow 0.2s", "&:hover": { transform: "translateY(-4px)", boxShadow: 4 } }}
          onClick={() => navigate("/pedidos")}
        >
          <CardContent>
            <Typography variant="h5" gutterBottom>
              📊 Pedidos
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Ver y gestionar todos los pedidos del sistema.
            </Typography>
          </CardContent>
        </Card>

        <Card
          sx={{ p: 3, cursor: "pointer", transition: "transform 0.2s, boxShadow 0.2s", "&:hover": { transform: "translateY(-4px)", boxShadow: 4 } }}
          onClick={() => navigate("/reservas")}
        >
          <CardContent>
            <Typography variant="h5" gutterBottom>
              📅 Calendario
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Revisar reservas y disponibilidad semanal.
            </Typography>
          </CardContent>
        </Card>

        <Card
          sx={{ p: 3, cursor: "pointer", transition: "transform 0.2s, boxShadow 0.2s", "&:hover": { transform: "translateY(-4px)", boxShadow: 4 } }}
          onClick={() => navigate("/gestion-recursos")}
        >
          <CardContent>
            <Typography variant="h5" gutterBottom>
              🧰 Gestión de Recursos
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Revisar y controlar inventario, equipos y stock.
            </Typography>
          </CardContent>
        </Card>
      </Box>
    </Container>
  );
}
