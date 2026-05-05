import {
  Box,
  Checkbox,
  Chip,
  IconButton,
  Tooltip,
  Typography,
  alpha,
} from "@mui/material";
import {
  CheckCircle,
  DeleteOutlined,
  RadioButtonUnchecked,
} from "@mui/icons-material";
import type { Tarea } from "../types";

interface TareaItemProps {
  tarea: Tarea;
  numero: number;
  onToggle: (id: number) => void;
  onEliminar: (id: number) => void;
}

export function TareaItem({ tarea, numero, onToggle, onEliminar }: TareaItemProps) {
  const completada = tarea.estado === "completada";

  return (
    <Box
      sx={{
        px: 2, py: 1.5,
        display: "flex",
        alignItems: "center",
        gap: 1.5,
        transition: "background-color 0.15s",
        "&:hover": { bgcolor: "action.hover" },
        "&:hover .delete-btn": { opacity: 1 },
        ...(completada && { bgcolor: (theme) => alpha(theme.palette.success.main, 0.03) }),
      }}
    >
      <Typography
        variant="caption"
        sx={{
          minWidth: 24,
          textAlign: "right",
          color: "text.disabled",
          userSelect: "none",
        }}
      >
        {numero}
      </Typography>

      <Tooltip title={completada ? "Marcar como pendiente" : "Marcar como completada"}>
        <Checkbox
          checked={completada}
          onChange={() => onToggle(tarea.id)}
          icon={<RadioButtonUnchecked />}
          checkedIcon={<CheckCircle />}
          color="success"
          sx={{ p: 0.5 }}
        />
      </Tooltip>

      <Typography
        variant="body2"
        sx={{
          flex: 1,
          ...(completada && {
            textDecoration: "line-through",
            color: "text.disabled",
          }),
        }}
      >
        {tarea.descripcion}
      </Typography>

      <Chip
        label={completada ? "Completada" : "Pendiente"}
        size="small"
        color={completada ? "success" : "warning"}
        variant="outlined"
        sx={{ fontWeight: 600, display: { xs: "none", sm: "flex" }, flexShrink: 0 }}
      />

      <Tooltip title="Eliminar tarea">
        <IconButton
          size="small"
          className="delete-btn"
          onClick={() => onEliminar(tarea.id)}
          sx={{ opacity: 0, transition: "opacity 0.15s", color: "error.main", flexShrink: 0 }}
        >
          <DeleteOutlined fontSize="small" />
        </IconButton>
      </Tooltip>
    </Box>
  );
}