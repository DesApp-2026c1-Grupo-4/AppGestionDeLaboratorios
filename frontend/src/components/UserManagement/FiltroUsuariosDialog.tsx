import { useState } from "react";
import { Box, Checkbox, Divider, Paper, Typography } from "@mui/material";
import { FilterListOutlined } from "@mui/icons-material";
import { FiltroDialog } from "../FiltroDialog";

interface Props {
  open: boolean;
  onClose: () => void;
  onApply: (rol: string | undefined, estado: string | undefined) => void;
  onClear?: () => void;
  initialRol?: string;
  initialEstado?: string;
  lastActiveElementRef?: React.RefObject<HTMLElement | null>;
}

const roles = ["Docente", "Mantenimiento"];
const estados = ["activo", "inactivo"];

export function FiltroUsuariosDialog({
  open,
  onClose,
  onApply,
  onClear,
  initialRol,
  initialEstado,
  lastActiveElementRef,
}: Props) {
  const [rolInput, setRolInput] = useState<string>(initialRol ?? "");
  const [estadoInput, setEstadoInput] = useState<string>(initialEstado ?? "");

  const handleAplicar = () => {
    const rol = rolInput || undefined;
    const estado = estadoInput || undefined;
    onApply(rol, estado);
  };

  const handleLimpiar = () => {
    setRolInput("");
    setEstadoInput("");
    if (onClear) onClear();
  };

  return (
    <FiltroDialog
      open={open}
      onClose={onClose}
      titulo="Filtrar usuarios"
      icono={<FilterListOutlined color="primary" aria-hidden="true" />}
      onAplicar={handleAplicar}
      onLimpiar={handleLimpiar}
      textoAplicar="Filtrar"
      aplicarDeshabilitado={!rolInput && !estadoInput}
      lastActiveElementRef={lastActiveElementRef}
    >
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Seleccione los filtros a aplicar
      </Typography>

      <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
        Filtrar por rol
      </Typography>
      {roles.map((rol) => (
        <Paper
          key={rol}
          variant="outlined"
          sx={{
            p: 1,
            mb: 1,
            cursor: "pointer",
            borderRadius: 1.5,
            border: "1px solid",
            borderColor: rolInput === rol ? "primary.main" : "divider",
            "&:hover": { borderColor: "primary.main", bgcolor: "action.hover" },
          }}
          onClick={() => setRolInput(rolInput === rol ? "" : rol)}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, pointerEvents: "none" }}>
            <Checkbox checked={rolInput === rol} size="small" sx={{ p: 0, flexShrink: 0 }} />
            <Typography variant="body2" sx={{ fontSize: "0.85rem", fontWeight: 500 }}>
              {rol}
            </Typography>
          </Box>
        </Paper>
      ))}

      <Divider sx={{ mb: 2, mt: 2 }} />

      <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
        Filtrar por estado
      </Typography>
      {estados.map((est) => (
        <Paper
          key={est}
          variant="outlined"
          sx={{
            p: 1,
            mb: 1,
            cursor: "pointer",
            borderRadius: 1.5,
            border: "1px solid",
            borderColor: estadoInput === est ? "primary.main" : "divider",
            "&:hover": { borderColor: "primary.main", bgcolor: "action.hover" },
          }}
          onClick={() => setEstadoInput(estadoInput === est ? "" : est)}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, pointerEvents: "none" }}>
            <Checkbox checked={estadoInput === est} size="small" sx={{ p: 0, flexShrink: 0 }} />
            <Typography variant="body2" sx={{ fontSize: "0.85rem", fontWeight: 500 }}>
              {est === "activo" ? "Activo" : "Inactivo"}
            </Typography>
          </Box>
        </Paper>
      ))}
    </FiltroDialog>
  );
}
