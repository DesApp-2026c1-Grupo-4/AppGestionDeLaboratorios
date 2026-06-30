import {
  Box,
  Checkbox,
  Chip,
  IconButton,
  List,
  ListItem,
  ListItemText,
  Tooltip,
  Typography,
  alpha,
} from "@mui/material";
import {
  CheckCircleOutlined,
  BuildOutlined,
  DeleteOutlined,
  RadioButtonUnchecked,
  ScienceOutlined,
} from "@mui/icons-material";
import { formatearCantidad } from "../utils/formatearCantidad";
import type { Tarea } from "../types";

interface SustanciaInfo {
  nombre: string;
  cantidad: number;
  unidad: string;
}

interface TareaItemProps {
  tarea: Tarea;
  numero: number;
  onToggle: (id: number) => void;
  onEliminar: (id: number) => void;
  sustancias?: SustanciaInfo[];
  deshabilitado?: boolean;
}

function limpiarDecimales(desc: string): string {
  return desc.replace(/\b(\d+\.\d+)\b/g, (_, num) => Number(num).toString());
}

export function TareaItem({ tarea, numero, onToggle, onEliminar, sustancias, deshabilitado }: TareaItemProps) {
  const completada = tarea.estado === "completada";

  return (
    <Box>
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
          <span>
            <Checkbox
              checked={completada}
              onChange={() => onToggle(tarea.id)}
              icon={<RadioButtonUnchecked />}
              checkedIcon={<CheckCircleOutlined />}
              color="success"
              disabled={deshabilitado}
              sx={{ p: 0.5 }}
            />
          </span>
        </Tooltip>

        <BuildOutlined fontSize="small" sx={{ color: completada ? 'grey.300' : 'grey.500', flexShrink: 0 }} />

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
          {limpiarDecimales(tarea.descripcion)}
        </Typography>

        <Chip
          label={completada ? "Completada" : "Pendiente"}
          size="small"
          color={completada ? "success" : "warning"}
          variant="outlined"
          sx={{ fontWeight: 700, borderRadius: 1.5, display: { xs: "none", sm: "flex" }, flexShrink: 0 }}
        />

        {!deshabilitado && (
        <Tooltip title="Eliminar tarea">
          <span>
            <IconButton
              size="small"
              className="delete-btn"
              onClick={() => onEliminar(tarea.id)}
              sx={{ opacity: 0, transition: "opacity 0.15s", color: "error.main", flexShrink: 0 }}
            >
              <DeleteOutlined fontSize="small" />
            </IconButton>
          </span>
        </Tooltip>
        )}
      </Box>

      {sustancias && sustancias.length > 0 && !completada && (
        <Box sx={{ ml: 7, mr: 2, mb: 1 }}>
          <Box
            sx={{
              px: 2, py: 1, borderRadius: 1,
              bgcolor: (theme) => alpha(theme.palette.info.main, 0.04),
              borderLeft: "3px solid",
              borderColor: "info.light",
            }}
          >
            <Typography variant="caption" color="text.secondary" sx={{ display: "flex", alignItems: "center", gap: 0.5, mb: 0.5 }}>
              <ScienceOutlined sx={{ fontSize: 14 }} />
              Requiere:
            </Typography>
            <List dense disablePadding>
              {sustancias.map((s, i) => (
                <ListItem key={i} sx={{ py: 0, px: 0 }}>
                  <ListItemText
                    primary={`${s.nombre}: ${formatearCantidad(s.cantidad)} ${s.unidad}`}
                    slotProps={{
                      primary: {
                        variant: "caption",
                        sx: { color: "text.secondary", fontStyle: "italic" },
                      },
                    }}
                  />
                </ListItem>
              ))}
            </List>
          </Box>
        </Box>
      )}
    </Box>
  );
}
