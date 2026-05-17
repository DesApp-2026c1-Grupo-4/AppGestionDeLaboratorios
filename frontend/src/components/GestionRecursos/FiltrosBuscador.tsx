import { useState, useMemo, useRef, useEffect } from "react";
import { Search, FilterList, Close } from "@mui/icons-material";
import { Box, Button, TextField, InputAdornment, Dialog, DialogTitle, DialogContent, DialogActions, Checkbox, FormControlLabel, FormLabel, Radio, RadioGroup, Paper, Grid, Divider, Typography, IconButton } from "@mui/material";

export interface FiltroOpcion {
  label: string;
  value: string;
}

interface FiltrosBuscadorProps {
  searchValue: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder?: string;
  filtros?: FiltroOpcion[];
  valoresFiltros?: string[];
  onFiltroChange?: (filtros: string[]) => void;
  tituloBooleano?: string;
}

export function FiltrosBuscador({
  searchValue,
  onSearchChange,
  searchPlaceholder = "Buscar...",
  filtros,
  valoresFiltros = [],
  onFiltroChange,
  tituloBooleano = "Preparación",
}: FiltrosBuscadorProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [filtrosSeleccionados, setFiltrosSeleccionados] = useState<string[]>(valoresFiltros);
  const [filtroBooleanoSeleccionado, setFiltroBooleanoSeleccionado] = useState<string>("");

  const filtrosSimples = useMemo(() => {
    return filtros?.filter(f => f.value !== "si" && f.value !== "no") ?? [];
  }, [filtros]);

  const tieneBooleanos = useMemo(() => {
    return filtros?.some(f => f.value === "si" || f.value === "no") ?? false;
  }, [filtros]);

  const handleOpenDialog = () => {
    setFiltrosSeleccionados(valoresFiltros.filter(v => v !== "si" && v !== "no"));
    const boolSel = valoresFiltros.find(v => v === "si" || v === "no") ?? "";
    setFiltroBooleanoSeleccionado(boolSel);
    setDialogOpen(true);
  };

  const handleCloseDialog = () => setDialogOpen(false);

  const handleApply = () => {
    const nuevos: string[] = [...filtrosSeleccionados];
    if (filtroBooleanoSeleccionado) nuevos.push(filtroBooleanoSeleccionado);
    if (onFiltroChange) onFiltroChange(nuevos);
    setDialogOpen(false);
  };

  const handleLimpiarFiltros = () => {
    setFiltrosSeleccionados([]);
    setFiltroBooleanoSeleccionado("");
    if (onFiltroChange) onFiltroChange([]);
  };

  const tieneFiltrosActivos = valoresFiltros.length > 0;

  const lastActiveRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (dialogOpen) lastActiveRef.current = document.activeElement as HTMLElement | null;
  }, [dialogOpen]);

  const filtrosBooleanos = useMemo(() => {
    return filtros?.filter(f => f.value === "si" || f.value === "no") ?? [];
  }, [filtros]);

  const labelSi = filtrosBooleanos.find(f => f.value === "si")?.label ?? "Sí";
  const labelNo = filtrosBooleanos.find(f => f.value === "no")?.label ?? "No";

  return (
    <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2, mb: 2, alignItems: "center" }}>
      <TextField
        size="small"
        placeholder={searchPlaceholder}
        value={searchValue}
        onChange={e => onSearchChange(e.target.value)}
        sx={{ minWidth: 250 }}
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <Search fontSize="small" color="action" />
              </InputAdornment>
            ),
          },
        }}
      />
      {filtros && filtros.length > 0 && (
        <Button
          variant={tieneFiltrosActivos ? "contained" : "outlined"}
          size="small"
          startIcon={<FilterList />}
          onClick={handleOpenDialog}
          color={tieneFiltrosActivos ? "primary" : "inherit"}
        >
          Filtrar {tieneFiltrosActivos ? `(${valoresFiltros.length})` : ""}
        </Button>
      )}

      <Dialog
        open={dialogOpen}
        onClose={handleCloseDialog}
        maxWidth="sm"
        fullWidth
        slotProps={{
          paper: { sx: { borderRadius: 2 } },
          transition: { onExited: () => { const lastActive = lastActiveRef.current; if (lastActive && document.contains(lastActive)) lastActive.focus(); } }
        }}
      >
        <DialogTitle sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", pb: 1 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <FilterList color="primary" />
            <Typography variant="h6" sx={{ fontWeight: 600 }}>Filtros</Typography>
          </Box>
          <IconButton size="small" onClick={handleCloseDialog}>
            <Close fontSize="small" />
          </IconButton>
        </DialogTitle>
        <Divider />
        <DialogContent sx={{ pt: 2 }}>
          {filtrosSimples.length > 0 && (
            <Box sx={{ mb: tieneBooleanos ? 3 : 0 }}>
              <FormLabel sx={{ fontWeight: 600, color: "text.primary", mb: 1.5, display: "block", fontSize: "0.9rem" }}>
                {tieneBooleanos ? "Opciones" : "Filtros disponibles"}
              </FormLabel>
              <Grid container spacing={1.5}>
                {filtrosSimples.map(f => (
                  <Grid size={{ xs: 6, sm: 4 }} key={f.value}>
                    <Paper
                      variant="outlined"
                      sx={{
                        p: 1.5,
                        cursor: "pointer",
                        transition: "all 0.2s ease",
                        borderRadius: 1.5,
                        border: "1px solid",
                        borderColor: filtrosSeleccionados.includes(f.value) ? "primary.main" : "divider",
                        bgcolor: filtrosSeleccionados.includes(f.value) ? "primary.light" : "transparent",
                        "&:hover": { borderColor: "primary.main", bgcolor: "action.hover" },
                      }}
                      onClick={() => {
                        if (filtrosSeleccionados.includes(f.value)) {
                          setFiltrosSeleccionados(filtrosSeleccionados.filter(v => v !== f.value));
                        } else {
                          setFiltrosSeleccionados([...filtrosSeleccionados, f.value]);
                        }
                      }}
                    >
                      <FormControlLabel
                        control={<Checkbox checked={filtrosSeleccionados.includes(f.value)} size="small" sx={{ p: 0, mr: 0.5 }} />}
                        label={f.label}
                        sx={{ m: 0, width: "100%", "& .MuiFormControlLabel-label": { fontSize: "0.85rem", fontWeight: 500 } }}
                      />
                    </Paper>
                  </Grid>
                ))}
              </Grid>
            </Box>
          )}

          {tieneBooleanos && (
            <Box sx={{ mt: filtrosSimples.length > 0 ? 2 : 0 }}>
              <Divider sx={{ mb: 2 }} />
              <FormLabel sx={{ fontWeight: 600, color: "text.primary", mb: 1.5, display: "block", fontSize: "0.9rem" }}>
                {tituloBooleano}
              </FormLabel>
              <RadioGroup
                row
                value={filtroBooleanoSeleccionado}
                onChange={e => setFiltroBooleanoSeleccionado(e.target.value)}
                sx={{ gap: 2, "& .MuiFormControlLabel-root": { mr: 3 } }}
              >
                <FormControlLabel
                  value="si"
                  control={<Radio size="small" color="primary" />}
                  label={labelSi}
                  sx={{ "& .MuiFormControlLabel-label": { fontWeight: 500 } }}
                />
                <FormControlLabel
                  value="no"
                  control={<Radio size="small" color="primary" />}
                  label={labelNo}
                  sx={{ "& .MuiFormControlLabel-label": { fontWeight: 500 } }}
                />
              </RadioGroup>
            </Box>
          )}
        </DialogContent>
        <Divider />
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button
            onClick={handleLimpiarFiltros}
            color="inherit"
            sx={{ mr: 1 }}
          >
            Limpiar todo
          </Button>
          <Box sx={{ flex: 1 }} />
          <Button onClick={handleCloseDialog} sx={{ mr: 1 }}>
            Cancelar
          </Button>
          <Button onClick={handleApply} variant="contained" disableElevation>
            Aplicar filtros
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}