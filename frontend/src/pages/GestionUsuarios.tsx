import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
  Typography,
  CircularProgress,
} from "@mui/material";
import ArrowBack from "@mui/icons-material/ArrowBack";
import AddIcon from "@mui/icons-material/Add";
import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { getRoleHome } from "../utils/auth";
import { apiUsuarios } from "../services/api";
import { UserTable, UserFormDialog } from "../components/UserManagement";
import { useSnackbar } from "../hooks/useSnackbar";
import type { UsuarioAdmin } from "../types";

export function GestionUsuarios() {
  const navigate = useNavigate();
  const { mostrarSnackbar } = useSnackbar();

  const [usuarios, setUsuarios] = useState<UsuarioAdmin[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const [formOpen, setFormOpen] = useState(false);
  const [editUser, setEditUser] = useState<UsuarioAdmin | null>(null);

  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [statusTarget, setStatusTarget] = useState<UsuarioAdmin | null>(null);

  useEffect(() => {
    cargarUsuarios();
  }, []);

  async function cargarUsuarios() {
    setLoading(true);
    try {
      const data = await apiUsuarios.getAll();
      setUsuarios(data);
    } catch {
      mostrarSnackbar("Error al cargar usuarios", "error");
    } finally {
      setLoading(false);
    }
  }

  const filtered = useMemo(
    () =>
      usuarios.filter((u) =>
        `${u.nombre} ${u.apellido} ${u.email}`
          .toLowerCase()
          .includes(search.toLowerCase())
      ),
    [usuarios, search]
  );

  async function handleCrear(
    data: Parameters<typeof apiUsuarios.create>[0]
  ) {
    try {
      const nuevo = await apiUsuarios.create(data);
      setUsuarios((prev) => [...prev, nuevo]);
      mostrarSnackbar("Usuario creado correctamente", "success");
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ||
        "Error al crear usuario";
      mostrarSnackbar(msg, "error");
    }
  }

  async function handleEditar(data: any, id?: number) {
    if (!id) return;
    try {
      const actualizado = await apiUsuarios.update(id, data);
      setUsuarios((prev) =>
        prev.map((u) => (u.id === id ? actualizado : u))
      );
      mostrarSnackbar("Usuario actualizado correctamente", "success");
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ||
        "Error al actualizar usuario";
      mostrarSnackbar(msg, "error");
    }
  }

  async function handleToggleStatus() {
    if (!statusTarget) return;
    const newStatus = !statusTarget.activo;
    try {
      const actualizado = await apiUsuarios.updateStatus(
        statusTarget.id,
        newStatus
      );
      setUsuarios((prev) =>
        prev.map((u) => (u.id === statusTarget.id ? actualizado : u))
      );
      mostrarSnackbar(
        `Usuario ${newStatus ? "activado" : "desactivado"} correctamente`,
        "success"
      );
    } catch {
      mostrarSnackbar("Error al cambiar estado del usuario", "error");
    } finally {
      setStatusDialogOpen(false);
      setStatusTarget(null);
    }
  }

  if (loading) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "50vh",
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 1100, mx: "auto", px: { xs: 2, sm: 3 }, py: 4 }}>
      <Button
        startIcon={<ArrowBack />}
        onClick={() => navigate(getRoleHome())}
        sx={{ mb: 2 }}
      >
        Volver al inicio
      </Button>

      <Stack spacing={3}>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 2,
          }}
        >
          <Typography variant="h5" sx={{ fontWeight: 700 }}>
            Administrar Personas
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => {
              setEditUser(null);
              setFormOpen(true);
            }}
          >
            Crear Usuario
          </Button>
        </Box>

        <TextField
          placeholder="Buscar por nombre, apellido o email..."
          size="small"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={{ maxWidth: 400 }}
        />

        <UserTable
          usuarios={filtered}
          onEdit={(user) => {
            setEditUser(user);
            setFormOpen(true);
          }}
          onToggleStatus={(user) => {
            setStatusTarget(user);
            setStatusDialogOpen(true);
          }}
        />
      </Stack>

      <UserFormDialog
        open={formOpen}
        user={editUser}
        onClose={() => {
          setFormOpen(false);
          setEditUser(null);
        }}
        onSave={(data, id) => {
          if (id) {
            handleEditar(data, id);
          } else {
            handleCrear(data as Parameters<typeof apiUsuarios.create>[0]);
          }
        }}
      />

      <Dialog
        open={statusDialogOpen}
        onClose={() => {
          setStatusDialogOpen(false);
          setStatusTarget(null);
        }}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>
          {statusTarget?.activo ? "Desactivar usuario" : "Activar usuario"}
        </DialogTitle>
        <DialogContent>
          {statusTarget && (
            <Typography>
              ¿Seguro que querés{" "}
              {statusTarget.activo ? "desactivar" : "activar"} a{" "}
              <strong>
                {statusTarget.nombre} {statusTarget.apellido}
              </strong>
              ?
            </Typography>
          )}
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => {
              setStatusDialogOpen(false);
              setStatusTarget(null);
            }}
            variant="outlined"
          >
            Cancelar
          </Button>
          <Button
            onClick={handleToggleStatus}
            variant="contained"
            color={statusTarget?.activo ? "error" : "success"}
          >
            {statusTarget?.activo ? "Desactivar" : "Activar"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
