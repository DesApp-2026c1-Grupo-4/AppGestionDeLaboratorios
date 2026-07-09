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
  useMediaQuery,
  useTheme,
} from "@mui/material";
import AddIcon from "@mui/icons-material/AddOutlined";
import EditIcon from "@mui/icons-material/EditOutlined";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOffOutlined";
import VisibilityIcon from "@mui/icons-material/VisibilityOutlined";
import FilterListIcon from "@mui/icons-material/FilterListOutlined";
import SortIcon from "@mui/icons-material/SortOutlined";
import PeopleOutlined from "@mui/icons-material/PeopleOutlined";
import { useState, useEffect, useMemo, useRef } from "react";
import { apiUsuarios } from "../services/api";
import { UserFormDialog, FiltroUsuariosDialog, OrdenarUsuariosDialog } from "../components/UserManagement";
import type { UsuarioSortField, UsuarioSortDirection, UsuarioSortConfig } from "../components/UserManagement/OrdenarUsuariosDialog";
import { PaginationControls } from "../components/GestionRecursos/PaginationControls";
import { useSnackbar } from "../hooks/useSnackbar";
import type { UsuarioAdmin, CreateUsuarioPayload } from "../types";

const fieldLabels: Record<UsuarioSortField, string> = {
  nombre: "Nombre",
  apellido: "Apellido",
  rol: "Rol",
  estado: "Estado",
  creadoEn: "Creación",
};

export function GestionUsuarios() {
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

  const isMobile = useMediaQuery(useTheme().breakpoints.down("sm"));

  const [page, setPage] = useState(() => {
    try { const v = localStorage.getItem("gestionUsuarios_page"); return v ? Number(v) : 1; } catch { return 1; }
  });
  const [rowsPerPage, setRowsPerPage] = useState(() => {
    try { const v = localStorage.getItem("gestionUsuarios_rowsPerPage"); return v ? Number(v) : 10; } catch { return 10; }
  });

  const hayFiltrosActivos = !!filtroRol || !!filtroEstado;
  const haySortActivo = sortField !== "creadoEn" || sortDirection !== "asc";

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await apiUsuarios.getAll();
        if (!cancelled) {
          setUsuarios(data);
          setLoading(false);
        }
      } catch {
        if (!cancelled) {
          mostrarSnackbar("Error al cargar usuarios", "error");
          setLoading(false);
        }
      }
    })();
    return () => { cancelled = true; };
  }, [mostrarSnackbar]);

  const filtrados = useMemo(() => {
    return usuarios.filter((u) => {
      if (u.rol === "Gestor") return false;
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

  const paginados = useMemo(() => {
    const start = (page - 1) * rowsPerPage;
    return ordenados.slice(start, start + rowsPerPage);
  }, [ordenados, page, rowsPerPage]);

  useEffect(() => {
    if (page > Math.ceil(ordenados.length / rowsPerPage) && ordenados.length > 0) {
      setPage(1);
    }
  }, [ordenados.length, rowsPerPage, page]);

  useEffect(() => { try { localStorage.setItem("gestionUsuarios_page", String(page)); } catch {} }, [page]);
  useEffect(() => { try { localStorage.setItem("gestionUsuarios_rowsPerPage", String(rowsPerPage)); } catch {} }, [rowsPerPage]);

  async function handleCrear(data: Parameters<typeof apiUsuarios.create>[0]) {
    try {
      const nuevo = await apiUsuarios.create(data);
      setUsuarios((prev) => [...prev, nuevo]);
      mostrarSnackbar("Usuario creado correctamente", "success");
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || "Error al crear usuario";
      mostrarSnackbar(msg, "error");
    }
  }

  async function handleEditar(data: Partial<CreateUsuarioPayload & { activo: boolean }>, id?: number) {
    if (!id) return;
    try {
      const actualizado = await apiUsuarios.update(id, data);
      setUsuarios((prev) => prev.map((u) => (u.id === id ? actualizado : u)));
      mostrarSnackbar("Usuario actualizado correctamente", "success");
    } catch (err: unknown) {
      const raw = (err as { response?: { data?: { message?: string | string[] } } })?.response?.data?.message;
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
    (document.activeElement as HTMLElement | null)?.blur();
    lastActiveRef.current = document.activeElement as HTMLElement | null;
    setFilterModalOpen(true);
  };

  const handleAbrirSort = () => {
    (document.activeElement as HTMLElement | null)?.blur();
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
    <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
      <Table size="small">
        <TableHead>
          <TableRow sx={{ bgcolor: "white", '& th': { borderBottom: '1px solid', borderBottomColor: 'grey.300' } }}>
            <TableCell sx={{ fontWeight: 600, fontSize: "0.75rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.05em", py: 1.5 }}>Nombre</TableCell>
            <TableCell sx={{ fontWeight: 600, fontSize: "0.75rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.05em", py: 1.5 }}>Apellido</TableCell>
            <TableCell sx={{ fontWeight: 600, fontSize: "0.75rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.05em", py: 1.5 }}>Email</TableCell>
            <TableCell sx={{ fontWeight: 600, fontSize: "0.75rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.05em", py: 1.5 }}>Rol</TableCell>
            <TableCell sx={{ fontWeight: 600, fontSize: "0.75rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.05em", py: 1.5 }}>Estado</TableCell>
            <TableCell sx={{ fontWeight: 600, fontSize: "0.75rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.05em", py: 1.5 }}>Acciones</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {paginados.length === 0 ? (
            <TableRow>
              <TableCell colSpan={6} sx={{ textAlign: "center", py: 4, color: "text.secondary" }}>
                No se encontraron usuarios
              </TableCell>
            </TableRow>
          ) : (
            paginados.map((user) => (
              <TableRow
                key={user.id}
                hover
                sx={{ '&:nth-of-type(even)': { bgcolor: 'grey.50' }, '& .MuiTableCell-root': { borderColor: 'grey.100', py: 2 } }}
              >
                <TableCell>{user.nombre}</TableCell>
                <TableCell>{user.apellido}</TableCell>
                <TableCell>{user.email}</TableCell>
                <TableCell>
                  <Chip label={user.rol} size="small" color="primary" variant="outlined" sx={{ fontWeight: 700, borderRadius: 1.5 }} />
                </TableCell>
                <TableCell>
                  <Chip
                    label={user.activo ? "Activo" : "Inactivo"}
                    color={user.activo ? "success" : "error"}
                    size="small"
                    variant="outlined"
                    sx={{ fontWeight: 700, borderRadius: 1.5 }}
                  />
                </TableCell>
                <TableCell>
                  <Tooltip title="Editar">
                    <IconButton size="small" onClick={() => { (document.activeElement as HTMLElement | null)?.blur(); setEditUser(user); setFormOpen(true); }}>
                      <EditIcon fontSize="small" sx={{ color: 'secondary.main' }} />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title={user.activo ? "Desactivar" : "Activar"}>
                    <IconButton size="small" onClick={() => { (document.activeElement as HTMLElement | null)?.blur(); setStatusTarget(user); setStatusDialogOpen(true); }}>
                      {user.activo ? <VisibilityOffIcon fontSize="small" sx={{ color: 'error.main' }} /> : <VisibilityIcon fontSize="small" sx={{ color: 'error.main' }} />}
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
    <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
      {paginados.length === 0 ? (
        <Paper variant="outlined" sx={{ p: 3, textAlign: "center", color: "text.secondary", borderRadius: 2, borderColor: 'grey.300' }}>
          No se encontraron usuarios
        </Paper>
      ) : (
        paginados.map((user) => (
          <Paper key={user.id} variant="outlined" sx={{ p: 2, borderRadius: 2, borderColor: 'grey.300', boxShadow: 'none' }}>
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 1, mb: 1.25 }}>
              <Box sx={{ minWidth: 0 }}>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>Nombre</Typography>
                <Typography variant="body2" sx={{ fontWeight: 700 }}>{user.apellido}, {user.nombre}</Typography>
              </Box>
              <Box sx={{ display: "flex", gap: 0.25, flexShrink: 0 }}>
                <Tooltip title="Editar">
                  <IconButton size="small" color="primary" onClick={() => { (document.activeElement as HTMLElement | null)?.blur(); setEditUser(user); setFormOpen(true); }}>
                    <EditIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
                <Tooltip title={user.activo ? "Desactivar" : "Activar"}>
                  <IconButton size="small" color="error" onClick={() => { (document.activeElement as HTMLElement | null)?.blur(); setStatusTarget(user); setStatusDialogOpen(true); }}>
                    {user.activo ? <VisibilityOffIcon fontSize="small" /> : <VisibilityIcon fontSize="small" />}
                  </IconButton>
                </Tooltip>
              </Box>
            </Box>
            <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 1 }}>
              <Paper variant="outlined" sx={{ p: 1.25, borderRadius: 1.5, borderColor: 'grey.300', bgcolor: 'grey.50', gridColumn: '1 / -1' }}>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>Email</Typography>
                <Typography variant="body2" sx={{ fontWeight: 700, mt: 0.5 }}>{user.email}</Typography>
              </Paper>
              <Paper variant="outlined" sx={{ p: 1.25, borderRadius: 1.5, borderColor: 'grey.300', bgcolor: 'grey.50' }}>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>Rol</Typography>
                <Chip label={user.rol} size="small" color="primary" variant="outlined" sx={{ mt: 0.5, fontWeight: 700, borderRadius: 1.5 }} />
              </Paper>
              <Paper variant="outlined" sx={{ p: 1.25, borderRadius: 1.5, borderColor: 'grey.300', bgcolor: 'grey.50' }}>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>Estado</Typography>
                <Chip
                  label={user.activo ? "Activo" : "Inactivo"}
                  color={user.activo ? "success" : "error"}
                  size="small"
                  variant="outlined"
                  sx={{ mt: 0.5, fontWeight: 700, borderRadius: 1.5 }}
                />
              </Paper>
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
      <Box sx={{ mb: 3 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 0.5 }}>
          <PeopleOutlined color="primary" sx={{ fontSize: 28 }} />
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
              Administrar Usuarios
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
              Gestioná los usuarios del sistema, sus roles y permisos.
            </Typography>
          </Box>
        </Box>
      </Box>

      <Box sx={{ display: "flex", gap: 2, mb: 2, flexWrap: "wrap", alignItems: "center", justifyContent: "space-between" }}>
        <TextField
          placeholder="Buscar por nombre, apellido o email..."
          size="small"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={{ flex: { xs: "1 1 100%", sm: "0 1 320px" }, '& .MuiOutlinedInput-root fieldset': { borderColor: 'grey.300' }, '& .MuiOutlinedInput-root:hover fieldset': { borderColor: 'grey.400' }, '& .MuiOutlinedInput-root.Mui-focused fieldset': { borderColor: 'primary.main' }, '& .MuiOutlinedInput-input': { color: 'grey.700' } }}
        />
        <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
          <Button
            variant="outlined"
            startIcon={<AddIcon />}
            onClick={() => { setEditUser(null); setFormOpen(true); }}
            sx={{ fontWeight: 700, bgcolor: 'white', borderColor: 'grey.300', color: 'primary.main', '&:hover': { bgcolor: 'white', borderColor: 'grey.400' }, textTransform: "none" }}
          >
            Crear Usuario
          </Button>
          <Button
            variant="outlined"
            startIcon={<FilterListIcon />}
            onClick={handleAbrirFiltros}
            sx={{ fontWeight: 700, bgcolor: 'white', borderColor: 'grey.300', color: hayFiltrosActivos ? 'primary.main' : 'grey.700', '&:hover': { bgcolor: 'white', borderColor: 'grey.400' }, textTransform: "none" }}
          >
            Filtrar
          </Button>
          <Button
            variant="outlined"
            startIcon={<SortIcon />}
            onClick={handleAbrirSort}
            sx={{ fontWeight: 700, bgcolor: 'white', borderColor: 'grey.300', color: haySortActivo ? 'primary.main' : 'grey.700', '&:hover': { bgcolor: 'white', borderColor: 'grey.400' }, textTransform: "none" }}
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
              sx={{ fontWeight: 600, borderRadius: 1.5 }}
            />
          )}
          {filtroEstado && (
            <Chip
              label={`Estado: ${filtroEstado === "activo" ? "Activo" : "Inactivo"}`}
              color="primary"
              variant="outlined"
              onDelete={() => setFiltroEstado("")}
              size="small"
              sx={{ fontWeight: 600, borderRadius: 1.5 }}
            />
          )}
          {haySortActivo && (
            <Chip
              label={`Orden: ${fieldLabels[sortField]} ${sortDirection === "asc" ? "↑" : "↓"}`}
              color="secondary"
              variant="outlined"
              onDelete={() => { setSortField("creadoEn"); setSortDirection("asc"); }}
              size="small"
              sx={{ fontWeight: 600, borderRadius: 1.5 }}
            />
          )}
          <Chip label="Limpiar todo" onClick={handleLimpiarTodo} size="small" sx={{ fontWeight: 600, borderRadius: 1.5 }} />
        </Box>
      )}

      {!isMobile && desktopTable}
      {!isMobile && <PaginationControls count={ordenados.length} page={page} rowsPerPage={rowsPerPage} onPageChange={setPage} onRowsPerPageChange={setRowsPerPage} label="Usuarios por página" />}
      {isMobile && mobileCards}
      {isMobile && <PaginationControls count={ordenados.length} page={page} rowsPerPage={rowsPerPage} onPageChange={setPage} onRowsPerPageChange={setRowsPerPage} label="Usuarios por página" />}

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
        onClose={() => { (document.activeElement as HTMLElement | null)?.blur(); setFilterModalOpen(false); }}
        onApply={(rol, estado) => { setFiltroRol(rol ?? ""); setFiltroEstado(estado ?? ""); setFilterModalOpen(false); }}
        onClear={() => { setFiltroRol(""); setFiltroEstado(""); }}
        initialRol={filtroRol}
        initialEstado={filtroEstado}
        lastActiveElementRef={lastActiveRef}
      />

      <OrdenarUsuariosDialog
        key={`sort-${sortField}-${sortDirection}`}
        open={sortModalOpen}
        onClose={() => { (document.activeElement as HTMLElement | null)?.blur(); setSortModalOpen(false); }}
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
        <DialogTitle sx={{ fontWeight: 700 }}>{statusTarget?.activo ? "Desactivar usuario" : "Activar usuario"}</DialogTitle>
        <DialogContent>
          {statusTarget && (
            <Typography>
              ¿Seguro que querés {statusTarget.activo ? "desactivar" : "activar"} a{" "}
              <strong>{statusTarget.nombre} {statusTarget.apellido}</strong>?
            </Typography>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            onClick={() => { setStatusDialogOpen(false); setStatusTarget(null); }}
            variant="outlined"
            sx={{ fontWeight: 700, bgcolor: 'white', borderColor: 'grey.300', '&:hover': { bgcolor: 'white', borderColor: 'grey.400' } }}
          >
            Cancelar
          </Button>
          <Button
            onClick={handleToggleStatus}
            variant="outlined"
            color={statusTarget?.activo ? "error" : "success"}
            sx={{ fontWeight: 700, bgcolor: 'white', borderColor: 'grey.300', '&:hover': { bgcolor: 'white', borderColor: 'grey.400' } }}
          >
            {statusTarget?.activo ? "Desactivar" : "Activar"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
