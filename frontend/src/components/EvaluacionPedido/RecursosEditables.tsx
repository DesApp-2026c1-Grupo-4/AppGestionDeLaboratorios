import { useMemo } from "react";
import { Box, IconButton, Paper, Stack, TextField, Tooltip, Typography, useTheme } from "@mui/material";
import { Delete } from "@mui/icons-material";
import { PrecisionManufacturingOutlined, Inventory2Outlined, ScienceOutlined } from "@mui/icons-material";
import type { RecursoItem, VerificacionEquipo, VerificacionMaterial, VerificacionReactivo } from "../../types";

interface RecursosEditablesProps {
  equipos: RecursoItem[];
  materiales: RecursoItem[];
  reactivos: RecursoItem[];
  verificacion: {
    equipos: VerificacionEquipo[];
    materiales: VerificacionMaterial[];
    reactivos: VerificacionReactivo[];
  };
  onCantidadChange: (section: "equipos" | "materiales" | "reactivos", itemId: string, cantidad: number) => void;
  onRemoveItem: (section: "equipos" | "materiales" | "reactivos", itemId: string) => void;
}

export function RecursosEditables({
  equipos,
  materiales,
  reactivos,
  verificacion,
  onCantidadChange,
  onRemoveItem,
}: RecursosEditablesProps) {
  const theme = useTheme();

  const recursos = useMemo(
    () => [
      { label: "Equipos", items: equipos, icon: <PrecisionManufacturingOutlined />, color: theme.palette.equipos.main, verif: verificacion.equipos },
      { label: "Materiales", items: materiales, icon: <Inventory2Outlined />, color: theme.palette.materiales.main, verif: verificacion.materiales },
      { label: "Reactivos", items: reactivos, icon: <ScienceOutlined />, color: theme.palette.reactivos.main, verif: verificacion.reactivos },
    ],
    [equipos, materiales, reactivos, verificacion, theme]
  );

  return (
    <>
      {recursos.map((recurso) => (
        <Paper key={recurso.label} variant="outlined" sx={{ p: 3, mb: 3, borderRadius: 2 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
            {recurso.icon}
            <Typography variant="subtitle1" sx={{ fontWeight: 700, color: recurso.color }}>
              {recurso.label}
            </Typography>
          </Box>

          {recurso.items.length === 0 ? (
            <Typography color="text.secondary">No hay ítems registrados.</Typography>
          ) : (
            <Stack spacing={2}>
              {recurso.items.map((item) => {
                const verifItem = recurso.verif.find((v) => v && String(v.id) === item.id);
                const suficiente = verifItem?.suficiente ?? true;

                return (
                  <Box
                    key={item.id}
                    sx={{
                      display: "flex",
                      flexDirection: { xs: "column", sm: "row" },
                      gap: { xs: 1, sm: 2 },
                      alignItems: { xs: "stretch", sm: "center" },
                      p: 1.5,
                      borderRadius: 1,
                      bgcolor: suficiente ? "transparent" : "error.lighter",
                      border: `1px solid ${suficiente ? theme.palette.divider : theme.palette.error.main}`,
                    }}
                  >
                    <Box sx={{ flex: { xs: "1 1 auto", sm: 1 }, minWidth: { xs: "100%", sm: "auto" } }}>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {item.nombre}
                      </Typography>
                      <Typography variant="caption" sx={{ color: "text.secondary" }}>
                        ID: {item.id}
                      </Typography>
                    </Box>

                    <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, flexWrap: "wrap" }}>
                      <Typography variant="caption" sx={{ color: "text.secondary" }}>
                        Solicitado:
                      </Typography>
                      <TextField
                        type="number"
                        size="small"
                        value={item.cantidad}
                        onChange={(event) =>
                          onCantidadChange(
                            recurso.label.toLowerCase() as "equipos" | "materiales" | "reactivos",
                            item.id,
                            Number(event.target.value)
                          )
                        }
                        slotProps={{ htmlInput: { min: 0 } }}
                        sx={{ width: 60 }}
                      />
                    </Box>

                    {verifItem && (
                      <Box sx={{ textAlign: { xs: "left", sm: "center" } }}>
                        <Typography variant="caption" sx={{ color: "text.secondary" }}>
                          {recurso.label === "Equipos" ? "Disp." : "Stock"}:{" "}
                          <strong style={{ color: suficiente ? theme.palette.success.main : theme.palette.error.main }}>
                            {"disponible" in verifItem ? (verifItem as VerificacionEquipo).disponible : (verifItem as VerificacionMaterial).stockActual}
                          </strong>
                        </Typography>
                      </Box>
                    )}

                    <Box sx={{ display: "flex", alignItems: "center", justifyContent: { xs: "flex-end", sm: "center" } }}>
                      <Tooltip title="Quitar elemento">
                        <IconButton
                          color="error"
                          size="small"
                          onClick={() =>
                            onRemoveItem(
                              recurso.label.toLowerCase() as "equipos" | "materiales" | "reactivos",
                              item.id
                            )
                          }
                        >
                          <Delete fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </Box>
                );
              })}
            </Stack>
          )}
        </Paper>
      ))}
    </>
  );
}