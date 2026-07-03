import { useState, useRef, useEffect } from "react";
import { SearchOutlined, FilterListOutlined, CloseOutlined } from "@mui/icons-material";
import { Box, Button, TextField, InputAdornment, Dialog, DialogTitle, DialogContent, DialogActions, Checkbox, FormControlLabel, FormLabel, Paper, Grid, Divider, Typography, IconButton } from "@mui/material";

export interface FiltroOpcion {
  label: string;
  value: string;
}

export interface GrupoFiltro {
  titulo: string;
  opciones: FiltroOpcion[];
}

interface FiltrosBuscadorProps {
  searchValue: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder?: string;
  grupos: GrupoFiltro[];
  valoresFiltros?: string[];
  onFiltroChange?: (filtros: string[]) => void;
}

export function FiltrosBuscador({
  searchValue,
  onSearchChange,
  searchPlaceholder = "Buscar...",
  grupos,
  valoresFiltros = [],
  onFiltroChange,
}: FiltrosBuscadorProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [filtrosSeleccionados, setFiltrosSeleccionados] = useState<string[]>(valoresFiltros);

  const handleOpenDialog = () => {
    setFiltrosSeleccionados(valoresFiltros);
    (document.activeElement as HTMLElement)?.blur();
    setDialogOpen(true);
  };

  const handleCloseDialog = () => setDialogOpen(false);

  const handleApply = () => {
    if (onFiltroChange) onFiltroChange(filtrosSeleccionados);
    setDialogOpen(false);
  };

  const handleLimpiarFiltros = () => {
    setFiltrosSeleccionados([]);
    if (onFiltroChange) onFiltroChange([]);
  };

  const tieneFiltrosActivos = valoresFiltros.length > 0;

  const lastActiveRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (dialogOpen) lastActiveRef.current = document.activeElement as HTMLElement | null;
  }, [dialogOpen]);

  const totalOpciones = grupos.reduce((sum, g) => sum + g.opciones.length, 0);

  return (
    <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2, mb: 2, alignItems: "center" }}>
      <TextField
        size="small"
        placeholder={searchPlaceholder}
        value={searchValue}
        onChange={e => onSearchChange(e.target.value)}
        sx={{ minWidth: 250, '& .MuiOutlinedInput-root fieldset': { borderColor: 'grey.300' }, '& .MuiOutlinedInput-root:hover fieldset': { borderColor: 'grey.400' }, '& .MuiOutlinedInput-root.Mui-focused fieldset': { borderColor: 'primary.main' }, '& .MuiOutlinedInput-input': { color: 'grey.700' } }}
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <SearchOutlined fontSize="small" color="action" />
              </InputAdornment>
            ),
          },
        }}
      />
      {totalOpciones > 0 && (
        <Button
          variant="outlined"
          size="small"
          startIcon={<FilterListOutlined />}
          onClick={handleOpenDialog}
          sx={{ fontWeight: 700, bgcolor: 'white', borderColor: 'grey.300', color: tieneFiltrosActivos ? 'primary.main' : 'grey.700', '&:hover': { bgcolor: 'white', borderColor: 'grey.400' } }}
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
            <FilterListOutlined color="primary" />
            <Typography variant="h6" sx={{ fontWeight: 600 }}>Filtros</Typography>
          </Box>
          <IconButton size="small" onClick={handleCloseDialog}>
            <CloseOutlined fontSize="small" />
          </IconButton>
        </DialogTitle>
        <Divider />
        <DialogContent sx={{ pt: 2 }}>
          {grupos.map((grupo, idx) => (
            <Box key={grupo.titulo} sx={{ mb: idx < grupos.length - 1 ? 3 : 0 }}>
              {idx > 0 && <Divider sx={{ mb: 2 }} />}
              <FormLabel sx={{ fontWeight: 600, color: "text.primary", mb: 1.5, display: "block", fontSize: "0.9rem" }}>
                {grupo.titulo}
              </FormLabel>
              <Grid container spacing={1.5}>
                {grupo.opciones.map(f => (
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
          ))}
        </DialogContent>
        <Divider />
        <DialogActions sx={{ px: 3, py: 2, flexDirection: { xs: "column", sm: "row" }, gap: 1, '& > :not(:last-child)': { sm: { mr: 1 } } }}>
          <Button
            onClick={handleLimpiarFiltros}
            variant="outlined"
            fullWidth={true}
            sx={{ fontWeight: 700, bgcolor: 'white', borderColor: 'grey.300', color: 'grey.700', '&:hover': { bgcolor: 'white', borderColor: 'grey.400' } }}
          >
            Limpiar todo
          </Button>
          <Box sx={{ flex: 1, display: { xs: "none", sm: "block" } }} />
          <Button
            onClick={handleCloseDialog}
            variant="outlined"
            fullWidth={true}
            sx={{ fontWeight: 700, bgcolor: 'white', borderColor: 'grey.300', color: 'error.main', '&:hover': { bgcolor: 'white', borderColor: 'grey.400' } }}
          >
            Cancelar
          </Button>
          <Button
            onClick={handleApply}
            variant="outlined"
            fullWidth={true}
            sx={{ fontWeight: 700, bgcolor: 'white', borderColor: 'grey.300', color: 'primary.main', '&:hover': { bgcolor: 'white', borderColor: 'grey.400' } }}
          >
            Aplicar filtros
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
