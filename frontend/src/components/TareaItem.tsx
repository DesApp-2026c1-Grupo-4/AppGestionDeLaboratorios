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
  CheckCircleOutlined,
  BuildOutlined,
  DeleteOutlined,
  RadioButtonUnchecked,
  ScienceOutlined,
} from "@mui/icons-material";
import { useState } from "react";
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
  const tieneSustancias = sustancias && sustancias.length > 0 && !completada;
  const [expandida, setExpandida] = useState(false);

  return (
    <Box>
      <Box
        onClick={() => {
          if (tieneSustancias) setExpandida(prev => !prev);
        }}
        sx={{
          px: 2, py: 1.5,
          display: "flex",
          alignItems: "center",
          gap: 1.5,
          transition: "background-color 0.15s",
          cursor: tieneSustancias ? "pointer" : "default",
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

        {tieneSustancias && (
          <Tooltip title={expandida ? "Ocultar sustancias básicas" : "Ver sustancias básicas"}>
            <ScienceOutlined
              sx={{
                fontSize: 18, color: expandida ? "primary.main" : "grey.400",
                transition: "transform 0.2s, color 0.2s",
                transform: expandida ? "rotate(180deg)" : "none",
                flexShrink: 0,
              }}
            />
          </Tooltip>
        )}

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
              onClick={(e) => { e.stopPropagation(); onEliminar(tarea.id); }}
              sx={{ opacity: 0, transition: "opacity 0.15s", color: "error.main", flexShrink: 0 }}
            >
              <DeleteOutlined fontSize="small" />
            </IconButton>
          </span>
        </Tooltip>
        )}
      </Box>

      {expandida && tieneSustancias && (
        <Box sx={{ ml: 7, mr: 2, mb: 1.5, p: 1.5, borderRadius: 1.5, bgcolor: (theme) => alpha(theme.palette.grey[50], 0.7), border: "1px solid", borderColor: "grey.200" }}>
          <Typography variant="caption" sx={{ fontWeight: 600, color: "text.secondary", display: "flex", alignItems: "center", gap: 0.5, mb: 0.75 }}>
            <ScienceOutlined sx={{ fontSize: 14 }} />
            Sustancias requeridas
          </Typography>
          {sustancias.map((s, i) => (
            <Typography key={i} variant="caption" sx={{ display: "block", color: "text.secondary", pl: 2.5, lineHeight: 1.6 }}>
              {s.nombre}: <strong>{formatearCantidad(s.cantidad)} {s.unidad}</strong>
            </Typography>
          ))}
        </Box>
      )}
    </Box>
  );
}
