import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
  CircularProgress,
  IconButton,
  Tooltip,
} from "@mui/material";
import ArrowBack from "@mui/icons-material/ArrowBack";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import VisibilityIcon from "@mui/icons-material/Visibility";
import FilterListIcon from "@mui/icons-material/FilterList";
import SortIcon from "@mui/icons-material/Sort";
import { useState, useEffect, useMemo, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { getRoleHome } from "../utils/auth";
import { apiUsuarios } from "../services/api";
import { UserFormDialog, FiltroUsuariosDialog, OrdenarUsuariosDialog } from "../components/UserManagement";
import type { UsuarioSortField, UsuarioSortDirection, UsuarioSortConfig } from "../components/UserManagement/OrdenarUsuariosDialog";
import { useSnackbar } from "../hooks/useSnackbar";
import type { UsuarioAdmin } from "../types";

const fieldLabels: Record<UsuarioSortField, string> = {
  nombre: "Nombre",
  apellido: "Apellido",
  rol: "Rol",
  estado: "Estado",
  creadoEn: "Creación",
};

export function GestionUsuarios() {
  const navigate = useNavigate();
  const { mostrarSnackbar } = useSnackbar();

  const [usuarios, setUsuarios] = useState<UsuarioAdmin[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const [filtroRol, setFiltroRol] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("");

  const [sortField, setSortField] = useState<UsuarioSortField>("creadoEn");
  const [sortDirection, setSortDirection] = useState<UsuarioSortDirection>("asc");

  const [filterModalOpen, setFilterModalOpen] = useState(false);
  const [sortModalOpen, setSortModalOpen] = useState(false);

  const [formOpen, setFormOpen] = useState(false);
  const [editUser, setEditUser] = useState<UsuarioAdmin | null>(null);

  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [statusTarget, setStatusTarget] = useState<UsuarioAdmin | null>(null);

  const lastActiveRef = useRef<HTMLElement | null>(null);

  const hayFiltrosActivos = !!filtroRol || !!filtroEstado;
  const haySortActivo = sortField !== "creadoEn" || sortDirection !== "asc";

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

  const filtrados = useMemo(() => {
    return usuarios.filter((u) => {
      const searchMatch = `${u.nombre} ${u.apellido} ${u.email}`
        .toLowerCase()
        .includes(search.toLowerCase());
      const rolMatch = !filtroRol || u.rol === filtroRol;
      const estadoMatch =
        !filtroEstado ||
        (filtroEstado === "activo" && u.activo) ||
        (filtroEstado === "inactivo" && !u.activo);
      return searchMatch && rolMatch && estadoMatch;
    });
  }, [usuarios, search, filtroRol, filtroEstado]);

  const ordenados = useMemo(() => {
    const sorted = [...filtrados];
    sorted.sort((a, b) => {
      let cmp = 0;
      switch (sortField) {
        case "nombre":
          cmp = `${a.nombre} ${a.apellido}`.localeCompare(`${b.nombre} ${b.apellido}`);
          break;
        case "apellido":
          cmp = a.apellido.localeCompare(b.apellido);
          break;
        case "rol":
          cmp = a.rol.localeCompare(b.rol);
          break;
        case "estado":
          cmp = Number(b.activo) - Number(a.activo);
          break;
        case "creadoEn":
          cmp = a.creadoEn.localeCompare(b.creadoEn);
          break;
      }
      return sortDirection === "asc" ? cmp : -cmp;
    });
    return sorted;
  }, [filtrados, sortField, sortDirection]);

  async function handleCrear(data: Parameters<typeof apiUsuarios.create>[0]) {
    try {
      const nuevo = await apiUsuarios.create(data);
      setUsuarios((prev) => [...prev, nuevo]);
      mostrarSnackbar("Usuario creado correctamente", "success");
    } catch (err: any) {
      const msg = err?.response?.data?.message || "Error al crear usuario";
      mostrarSnackbar(msg, "error");
    }
  }

  async function handleEditar(data: any, id?: number) {
    if (!id) return;
    try {
      const actualizado = await apiUsuarios.update(id, data);
      setUsuarios((prev) => prev.map((u) => (u.id === id ? actualizado : u)));
      mostrarSnackbar("Usuario actualizado correctamente", "success");
    } catch (err: any) {
      const raw = err?.response?.data?.message;
      const msg = Array.isArray(raw) ? raw.join(". ") : raw || "Error al actualizar usuario";
      mostrarSnackbar(msg, "error");
    }
  }

  async function handleToggleStatus() {
    if (!statusTarget) return;
    const newStatus = !statusTarget.activo;
    try {
      const actualizado = await apiUsuarios.updateStatus(statusTarget.id, newStatus);
      setUsuarios((prev) => prev.map((u) => (u.id === statusTarget.id ? actualizado : u)));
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

  const handleAbrirFiltros = () => {
    lastActiveRef.current = document.activeElement as HTMLElement | null;
    setFilterModalOpen(true);
  };

  const handleAbrirSort = () => {
    lastActiveRef.current = document.activeElement as HTMLElement | null;
    setSortModalOpen(true);
  };

  const handleLimpiarTodo = () => {
    setFiltroRol("");
    setFiltroEstado("");
    setSortField("creadoEn");
    setSortDirection("asc");
  };

  const desktopTable = (
    <TableContainer component={Paper} elevation={2}>
      <Table size="small">
        <TableHead sx={{ backgroundColor: "primary.main" }}>
          <TableRow>
            <TableCell sx={{ color: "primary.contrastText", fontWeight: 700 }}>Nombre</TableCell>
            <TableCell sx={{ color: "primary.contrastText", fontWeight: 700 }}>Apellido</TableCell>
            <TableCell sx={{ color: "primary.contrastText", fontWeight: 700 }}>Email</TableCell>
            <TableCell sx={{ color: "primary.contrastText", fontWeight: 700 }}>Rol</TableCell>
            <TableCell sx={{ color: "primary.contrastText", fontWeight: 700 }}>Estado</TableCell>
            <TableCell sx={{ color: "primary.contrastText", fontWeight: 700 }}>Acciones</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {ordenados.length === 0 ? (
            <TableRow>
              <TableCell colSpan={6} sx={{ textAlign: "center", py: 4, color: "text.secondary" }}>
                No se encontraron usuarios
              </TableCell>
            </TableRow>
          ) : (
            ordenados.map((user, index) => (
              <TableRow
                key={user.id}
                hover
                sx={{ backgroundColor: index % 2 === 0 ? "#fff" : "#f5f5f5", "&:hover": { backgroundColor: "#d5d5d5" } }}
              >
                <TableCell>{user.nombre}</TableCell>
                <TableCell>{user.apellido}</TableCell>
                <TableCell>{user.email}</TableCell>
                <TableCell>
                  <Chip label={user.rol} size="small" color="primary" variant="outlined" />
                </TableCell>
                <TableCell>
                  <Chip
                    label={user.activo ? "Activo" : "Inactivo"}
                    color={user.activo ? "success" : "error"}
                    size="small"
                  />
                </TableCell>
                <TableCell>
                  <Tooltip title="Editar">
                    <IconButton size="small" onClick={() => { setEditUser(user); setFormOpen(true); }}>
                      <EditIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title={user.activo ? "Desactivar" : "Activar"}>
                    <IconButton size="small" onClick={() => { setStatusTarget(user); setStatusDialogOpen(true); }}>
                      {user.activo ? <VisibilityOffIcon fontSize="small" /> : <VisibilityIcon fontSize="small" />}
                    </IconButton>
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </TableContainer>
  );

  const mobileCards = (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
      {ordenados.length === 0 ? (
        <Typography sx={{ textAlign: "center", py: 4, color: "text.secondary" }}>
          No se encontraron usuarios
        </Typography>
      ) : (
        ordenados.map((user) => (
          <Paper key={user.id} elevation={2} sx={{ p: 2, backgroundColor: "#fff" }}>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <Typography variant="body2" color="text.secondary" sx={{ fontWeight: "bold" }}>
                  {user.apellido}, {user.nombre}
                </Typography>
                <Box sx={{ display: "flex", gap: 0.5 }}>
                  <Tooltip title="Editar">
                    <IconButton size="small" onClick={() => { setEditUser(user); setFormOpen(true); }}>
                      <EditIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title={user.activo ? "Desactivar" : "Activar"}>
                    <IconButton size="small" onClick={() => { setStatusTarget(user); setStatusDialogOpen(true); }}>
                      {user.activo ? <VisibilityOffIcon fontSize="small" /> : <VisibilityIcon fontSize="small" />}
                    </IconButton>
                  </Tooltip>
                </Box>
              </Box>
              <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 1 }}>
                <Box>
                  <Typography variant="caption" color="text.secondary">Email</Typography>
                  <Typography variant="body2">{user.email}</Typography>
                </Box>
                <Box>
                  <Typography variant="caption" color="text.secondary">Rol</Typography>
                  <Typography variant="body2">{user.rol}</Typography>
                </Box>
                <Box>
                  <Typography variant="caption" color="text.secondary">Estado</Typography>
                  <Chip
                    label={user.activo ? "Activo" : "Inactivo"}
                    color={user.activo ? "success" : "error"}
                    size="small"
                  />
                </Box>
              </Box>
            </Box>
          </Paper>
        ))
      )}
    </Box>
  );

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "50vh" }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 1100, mx: "auto", px: { xs: 2, sm: 3 }, py: 4 }}>
      <Button startIcon={<ArrowBack />} onClick={() => navigate(getRoleHome())} sx={{ mb: 2 }}>
        Volver al inicio
      </Button>

      <Box sx={{ mb: 4, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <Typography variant="h4" component="h1">
          Administrar Usuarios
        </Typography>
        <Box sx={{ display: "flex", gap: 1 }}>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => { setEditUser(null); setFormOpen(true); }}
            sx={{ textTransform: "none" }}
          >
            Crear Usuario
          </Button>
          <Button
            variant="outlined"
            startIcon={<FilterListIcon />}
            onClick={handleAbrirFiltros}
            sx={{ textTransform: "none" }}
          >
            Filtrar
          </Button>
          <Button
            variant="outlined"
            startIcon={<SortIcon />}
            onClick={handleAbrirSort}
            sx={{ textTransform: "none" }}
            color={haySortActivo ? "primary" : "inherit"}
          >
            Ordenar
          </Button>
        </Box>
      </Box>

      {(hayFiltrosActivos || haySortActivo) && (
        <Box sx={{ mb: 2, display: "flex", gap: 1, flexWrap: "wrap" }}>
          {filtroRol && (
            <Chip
              label={`Rol: ${filtroRol}`}
              color="primary"
              variant="outlined"
              onDelete={() => setFiltroRol("")}
              size="small"
            />
          )}
          {filtroEstado && (
            <Chip
              label={`Estado: ${filtroEstado === "activo" ? "Activo" : "Inactivo"}`}
              color="primary"
              variant="outlined"
              onDelete={() => setFiltroEstado("")}
              size="small"
            />
          )}
          {haySortActivo && (
            <Chip
              label={`Orden: ${fieldLabels[sortField]} ${sortDirection === "asc" ? "↑" : "↓"}`}
              color="secondary"
              variant="outlined"
              onDelete={() => { setSortField("creadoEn"); setSortDirection("asc"); }}
              size="small"
            />
          )}
          <Chip label="Limpiar todo" onClick={handleLimpiarTodo} size="small" />
        </Box>
      )}

      <TextField
        placeholder="Buscar por nombre, apellido o email..."
        size="small"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        sx={{ mb: 2, maxWidth: 400 }}
      />

      <Box sx={{ display: { xs: "none", md: "block" } }}>
        {desktopTable}
      </Box>
      <Box sx={{ display: { xs: "block", md: "none" } }}>
        {mobileCards}
      </Box>

      <UserFormDialog
        open={formOpen}
        user={editUser}
        onClose={() => { setFormOpen(false); setEditUser(null); }}
        onSave={(data, id) => {
          if (id) handleEditar(data, id);
          else handleCrear(data as Parameters<typeof apiUsuarios.create>[0]);
        }}
      />

      <FiltroUsuariosDialog
        key={`${filterModalOpen}-${filtroRol}-${filtroEstado}`}
        open={filterModalOpen}
        onClose={() => setFilterModalOpen(false)}
        onApply={(rol, estado) => { setFiltroRol(rol ?? ""); setFiltroEstado(estado ?? ""); setFilterModalOpen(false); }}
        onClear={() => { setFiltroRol(""); setFiltroEstado(""); }}
        initialRol={filtroRol}
        initialEstado={filtroEstado}
        lastActiveElementRef={lastActiveRef}
      />

      <OrdenarUsuariosDialog
        key={`sort-${sortField}-${sortDirection}`}
        open={sortModalOpen}
        onClose={() => setSortModalOpen(false)}
        onApply={(config: UsuarioSortConfig) => { setSortField(config.field); setSortDirection(config.direction); setSortModalOpen(false); }}
        onClear={() => { setSortField("creadoEn"); setSortDirection("asc"); }}
        initialField={sortField}
        initialDirection={sortDirection}
        lastActiveElementRef={lastActiveRef}
      />

      <Dialog
        open={statusDialogOpen}
        onClose={() => { setStatusDialogOpen(false); setStatusTarget(null); }}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>{statusTarget?.activo ? "Desactivar usuario" : "Activar usuario"}</DialogTitle>
        <DialogContent>
          {statusTarget && (
            <Typography>
              ¿Seguro que querés {statusTarget.activo ? "desactivar" : "activar"} a{" "}
              <strong>{statusTarget.nombre} {statusTarget.apellido}</strong>?
            </Typography>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => { setStatusDialogOpen(false); setStatusTarget(null); }} variant="outlined">
            Cancelar
          </Button>
          <Button onClick={handleToggleStatus} variant="contained" color={statusTarget?.activo ? "error" : "success"}>
            {statusTarget?.activo ? "Desactivar" : "Activar"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
