import {
  Table,
  TableContainer,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  Paper,
  Chip,
  IconButton,
  Tooltip,
} from "@mui/material";
import EditIcon from "@mui/icons-material/EditOutlined";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOffOutlined";
import VisibilityIcon from "@mui/icons-material/VisibilityOutlined";
import type { UsuarioAdmin } from "../../types";

interface UserTableProps {
  usuarios: UsuarioAdmin[];
  onEdit: (user: UsuarioAdmin) => void;
  onToggleStatus: (user: UsuarioAdmin) => void;
}

export function UserTable({ usuarios, onEdit, onToggleStatus }: UserTableProps) {
  if (usuarios.length === 0) {
    return (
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
            <TableRow>
              <TableCell colSpan={6} sx={{ textAlign: "center", py: 4, color: "text.secondary" }}>
                No se encontraron usuarios
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </TableContainer>
    );
  }

  return (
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
          {usuarios.map((user) => (
            <TableRow key={user.id} hover>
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
                  <IconButton size="small" onClick={() => onEdit(user)}>
                    <EditIcon fontSize="small" sx={{ color: "secondary.main" }} />
                  </IconButton>
                </Tooltip>
                <Tooltip title={user.activo ? "Desactivar" : "Activar"}>
                  <IconButton size="small" onClick={() => onToggleStatus(user)}>
                    {user.activo ? (
                      <VisibilityOffIcon fontSize="small" />
                    ) : (
                      <VisibilityIcon fontSize="small" />
                    )}
                  </IconButton>
                </Tooltip>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
