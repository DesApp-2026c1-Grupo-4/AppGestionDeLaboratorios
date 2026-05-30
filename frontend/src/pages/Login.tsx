import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Button,
  Card,
  CardContent,
  Container,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Typography,
  Alert,
  type SelectChangeEvent,
} from "@mui/material";
import { apiDocentes, apiPersonalMantenimiento, type Docente, type PersonalMantenimiento } from "../services/api";
import type { AppUserRole } from "../utils/auth";
import { getCurrentUser } from "../utils/auth";

const roles: AppUserRole[] = ["Docente", "Mantenimiento", "Gestor"];

export function Login() {
  const navigate = useNavigate();
  const currentUser = getCurrentUser();
  const [selectedRole, setSelectedRole] = useState<AppUserRole>("Docente");
  const [docentes, setDocentes] = useState<Docente[]>([]);
  const [personalMantenimiento, setPersonalMantenimiento] = useState<PersonalMantenimiento[]>([]);
  const [selectedDocenteId, setSelectedDocenteId] = useState<number | "">("");
  const [selectedPersonalMantenimientoId, setSelectedPersonalMantenimientoId] = useState<number | "">("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDocentes = async () => {
      try {
        const docentesData = await apiDocentes.getAll();
        setDocentes(docentesData);
      } catch (err) {
        console.error(err);
      }
    };

    const fetchPersonalMantenimiento = async () => {
      try {
        const personalData = await apiPersonalMantenimiento.getAll();
        setPersonalMantenimiento(personalData);
      } catch (err) {
        console.error(err);
      }
    };

    fetchDocentes();
    fetchPersonalMantenimiento();
  }, []);

  const handleRoleSelect = (role: AppUserRole) => {
    setSelectedRole(role);
    setError(null);
  };

  const handleDocenteChange = (event: SelectChangeEvent<number | "">) => {
    setSelectedDocenteId(Number(event.target.value));
    setError(null);
  };

  const handlePersonalMantenimientoChange = (event: SelectChangeEvent<number | "">) => {
    setSelectedPersonalMantenimientoId(Number(event.target.value));
    setError(null);
  };

  const handleLogin = () => {
    if (selectedRole === "Docente") {
      if (!selectedDocenteId) {
        setError("Debe seleccionar un docente para iniciar sesión.");
        return;
      }
      const docente = docentes.find((d) => d.id === Number(selectedDocenteId));
      if (!docente) {
        setError("Docente inválido.");
        return;
      }
      localStorage.setItem(
        "user",
        JSON.stringify({ role: "Docente", docenteId: docente.id, docenteNombre: docente.nombre })
      );
      navigate("/docente");
      return;
    }

    if (selectedRole === "Mantenimiento") {
      if (!selectedPersonalMantenimientoId) {
        setError("Debe seleccionar un perfil de personal de mantenimiento para iniciar sesión.");
        return;
      }
      const personal = personalMantenimiento.find((p) => p.id === Number(selectedPersonalMantenimientoId));
      if (!personal) {
        setError("Personal de mantenimiento inválido.");
        return;
      }
      localStorage.setItem(
        "user",
        JSON.stringify({
          role: "Mantenimiento",
          personalMantenimientoId: personal.id,
          personalMantenimientoNombre: personal.nombre,
        })
      );
      navigate("/mantenimiento");
      return;
    }

    localStorage.setItem("user", JSON.stringify({ role: selectedRole }));
    navigate("/gestor");
  };

  const roleHome = currentUser
    ? currentUser.role === "Docente"
      ? "/docente"
      : currentUser.role === "Mantenimiento"
      ? "/mantenimiento"
      : "/gestor"
    : "/";

  useEffect(() => {
    if (currentUser) {
      navigate(roleHome, { replace: true });
    }
  }, [currentUser, navigate, roleHome]);

  if (currentUser) {
    return null;
  }

  return (
    <Container maxWidth="md" sx={{ py: 6 }}>
      <Box sx={{ textAlign: "center", mb: 4 }}>
        <Typography variant="h4" gutterBottom>
          Sistema de Pedidos de Laboratorio
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Seleccione su rol para continuar.
        </Typography>
      </Box>

      <Box
        sx={{
          display: "grid",
          gap: 3,
          gridTemplateColumns: { xs: "1fr", md: "repeat(3, 1fr)" },
          mb: 4,
        }}
      >
        {roles.map((role) => (
          <Card
            key={role}
            onClick={() => handleRoleSelect(role)}
            sx={{
              p: 3,
              cursor: "pointer",
              border: selectedRole === role ? (theme) => `2px solid ${theme.palette.primary.main}` : "1px solid",
              borderColor: selectedRole === role ? "primary.main" : "divider",
              boxShadow: selectedRole === role ? 3 : 1,
              transition: "transform 0.2s, box-shadow 0.2s",
              "&:hover": { transform: "translateY(-4px)", boxShadow: 4 },
            }}
          >
            <CardContent>
              <Typography variant="h5" gutterBottom>
                {role}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Acceda al panel de {role.toLowerCase()}.
              </Typography>
            </CardContent>
          </Card>
        ))}
      </Box>

      {selectedRole === "Docente" && (
        <FormControl fullWidth sx={{ mb: 3 }}>
          <InputLabel id="select-docente-label">Docente</InputLabel>
          <Select
            labelId="select-docente-label"
            label="Docente"
            value={selectedDocenteId}
            onChange={handleDocenteChange}
          >
            {docentes.map((docente) => (
              <MenuItem key={docente.id} value={docente.id}>
                {docente.nombre}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      )}

      {selectedRole === "Mantenimiento" && (
        <FormControl fullWidth sx={{ mb: 3 }}>
          <InputLabel id="select-personal-mantenimiento-label">Personal de mantenimiento</InputLabel>
          <Select
            labelId="select-personal-mantenimiento-label"
            label="Personal de mantenimiento"
            value={selectedPersonalMantenimientoId}
            onChange={handlePersonalMantenimientoChange}
          >
            {personalMantenimiento.map((personal) => (
              <MenuItem key={personal.id} value={personal.id}>
                {personal.nombre}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      )}

      {error ? (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      ) : null}

      <Button variant="contained" size="large" fullWidth onClick={handleLogin}>
        Iniciar como {selectedRole}
      </Button>
    </Container>
  );
}
