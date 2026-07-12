import { SearchOutlined, AddOutlined, FilterListOutlined, SortOutlined } from "@mui/icons-material";
import { Box, Button, Chip, TextField, InputAdornment } from "@mui/material";

interface TablaHeaderProps {
  busqueda: string;
  onBusquedaChange: (value: string) => void;
  placeholder?: string;
  mostrarBusqueda?: boolean;
  hayFiltrosActivos: boolean;
  haySortActivo: boolean;
  cantidadFiltros?: number;
  mostrarFiltrar: boolean;
  mostrarOrdenar: boolean;
  mostrarCrear: boolean;
  crearLabel?: string;
  onCreateClick?: () => void;
  onAbrirFiltros?: () => void;
  onAbrirSort?: () => void;
  filtrosChips?: { label: string; onDelete: () => void }[];
  sortChip?: { label: string; onDelete: () => void } | null;
  onLimpiarTodo: () => void;
}

export function TablaHeader({
  busqueda,
  onBusquedaChange,
  placeholder,
  mostrarBusqueda = true,
  hayFiltrosActivos,
  haySortActivo,
  cantidadFiltros,
  mostrarFiltrar,
  mostrarOrdenar,
  mostrarCrear,
  crearLabel,
  onCreateClick,
  onAbrirFiltros,
  onAbrirSort,
  filtrosChips,
  sortChip,
  onLimpiarTodo,
}: TablaHeaderProps) {
  return (
    <>
      <Box sx={{ display: "flex", gap: 2, mb: 2, flexWrap: "wrap", alignItems: "center", justifyContent: "space-between" }}>
        {mostrarBusqueda && (
          <TextField
            size="small"
            placeholder={placeholder ?? "Buscar..."}
            value={busqueda}
            onChange={(e) => onBusquedaChange(e.target.value)}
            sx={{
              flex: { xs: "1 1 100%", sm: "0 1 320px" },
              '& .MuiOutlinedInput-root fieldset': { borderColor: 'grey.300' },
              '& .MuiOutlinedInput-root:hover fieldset': { borderColor: 'grey.400' },
              '& .MuiOutlinedInput-root.Mui-focused fieldset': { borderColor: 'primary.main' },
              '& .MuiOutlinedInput-input': { color: 'grey.700' }
            }}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchOutlined fontSize="small" color="action" aria-hidden="true" />
                  </InputAdornment>
                ),
              },
            }}
          />
        )}

        <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", width: { xs: '100%', sm: 'auto' } }}>
          {mostrarFiltrar && (
            <Button variant="outlined" size="small" startIcon={<FilterListOutlined />} onClick={() => { (document.activeElement as HTMLElement)?.blur(); onAbrirFiltros?.(); }}
              sx={{ flex: { xs: 1, sm: '0 0 auto' }, fontWeight: 700, bgcolor: 'white', borderColor: 'grey.300', color: hayFiltrosActivos ? 'primary.main' : 'grey.700', '&:hover': { bgcolor: 'white', borderColor: 'grey.400' }, textTransform: "none" }}>
              Filtrar {hayFiltrosActivos ? `(${cantidadFiltros})` : ""}
            </Button>
          )}
          {mostrarOrdenar && (
            <Button variant="outlined" size="small" startIcon={<SortOutlined />} onClick={() => { (document.activeElement as HTMLElement)?.blur(); onAbrirSort?.(); }}
              sx={{ flex: { xs: 1, sm: '0 0 auto' }, fontWeight: 700, bgcolor: 'white', borderColor: 'grey.300', color: haySortActivo ? 'primary.main' : 'grey.700', '&:hover': { bgcolor: 'white', borderColor: 'grey.400' }, textTransform: "none" }}>
              Ordenar
            </Button>
          )}
          {mostrarCrear && (
            <Button variant="outlined" size="small" startIcon={<AddOutlined />} onClick={() => { (document.activeElement as HTMLElement)?.blur(); onCreateClick?.(); }}
              sx={{ width: { xs: '100%', sm: 'auto' }, fontWeight: 700, bgcolor: 'white', borderColor: 'grey.300', color: 'primary.main', '&:hover': { bgcolor: 'white', borderColor: 'grey.400' }, textTransform: "none" }}>
              {crearLabel || "Nuevo"}
            </Button>
          )}
        </Box>
      </Box>

      {(filtrosChips?.length || sortChip) && (
        <Box sx={{ mb: 2, display: "flex", gap: 1, flexWrap: "wrap" }}>
          {filtrosChips?.map((chip, i) => (
            <Chip key={i} label={chip.label} color="primary" variant="outlined" onDelete={chip.onDelete}
              size="small" sx={{ fontWeight: 600, borderRadius: 1.5 }} />
          ))}
          {sortChip && (
            <Chip label={sortChip.label} color="secondary" variant="outlined" onDelete={sortChip.onDelete}
              size="small" sx={{ fontWeight: 600, borderRadius: 1.5 }} />
          )}
          <Chip label="Limpiar todo" variant="outlined" onClick={onLimpiarTodo}
            size="small" sx={{ fontWeight: 600, borderRadius: 1.5 }} />
        </Box>
      )}
    </>
  );
}
