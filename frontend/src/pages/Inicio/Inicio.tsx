import { Box, Card, CardContent, Container, Grid, Typography } from "@mui/material";
import AnalyticsIcon from "@mui/icons-material/Analytics";
import AssignmentIcon from "@mui/icons-material/Assignment";
import BuildIcon from "@mui/icons-material/Build";
import { useNavigate } from "react-router-dom";

export function Inicio() {
  const navigate = useNavigate();

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ textAlign: "center", mb: 6 }}>
        <Typography variant="h3" component="h1" gutterBottom>
          Sistema de Gestión de Laboratorios
        </Typography>
        <Typography variant="h6" color="text.secondary">
          Universidad Nacional de Hurlingham 
        </Typography>
      </Box>

      <Grid container spacing={4}>
        <Grid size={{ xs: 12, md: 4 }}>
          <Card 
            sx={{ 
              p: 2, 
              textAlign: "center", 
              cursor: "pointer",
              transition: "transform 0.2s, box-shadow 0.2s",
              "&:hover": { 
                transform: "translateY(-4px)",
                boxShadow: 4 
              }
            }}
            onClick={() => navigate("/nuevo-pedido")}
          >
            <CardContent>
              <AssignmentIcon sx={{ fontSize: 60, color: "primary.main", mb: 2 }} />
              <Typography variant="h5" gutterBottom>
                Nuevo Pedido
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Solicitar recursos de laboratorio para una fecha específica
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <Card 
            sx={{ 
              p: 2, 
              textAlign: "center", 
              cursor: "pointer",
              transition: "transform 0.2s, box-shadow 0.2s",
              "&:hover": { 
                transform: "translateY(-4px)",
                boxShadow: 4 
              }
            }}
            onClick={() => navigate("/pedidos")}
          >
            <CardContent>
              <AnalyticsIcon sx={{ fontSize: 60, color: "success.main", mb: 2 }} />
              <Typography variant="h5" gutterBottom>
                Ver Pedidos
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Consultar y dar seguimiento a los pedidos realizados
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <Card 
            sx={{ 
              p: 2, 
              textAlign: "center", 
              cursor: "pointer",
              transition: "transform 0.2s, box-shadow 0.2s",
              "&:hover": { 
                transform: "translateY(-4px)",
                boxShadow: 4 
              }
            }}
            onClick={() => navigate("/login")}
          >
            <CardContent>
              <BuildIcon sx={{ fontSize: 60, color: "secondary.main", mb: 2 }} />
              <Typography variant="h5" gutterBottom>
                Seleccionar Perfil
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Acceder como Docente o Mantenimiento para ver su panel específico.
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );
}