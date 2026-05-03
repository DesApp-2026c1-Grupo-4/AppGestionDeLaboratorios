import { FormControl, InputLabel, MenuItem, Paper, Select, Box, Typography } from "@mui/material";
import { Apartment } from "@mui/icons-material";
import type { SelectChangeEvent } from "@mui/material";

interface Laboratorio {
  id: number;
  nombre: string;
  capacidad: number;
}

interface SelectorLaboratorioProps {
  laboratorio: string;
  laboratorios: Laboratorio[];
  laboratoriosFiltrados: Laboratorio[];
  onChange: (event: SelectChangeEvent<string>) => void;
}

export function SelectorLaboratorio({
  laboratorio,
  laboratorios,
  laboratoriosFiltrados,
  onChange,
}: SelectorLaboratorioProps) {
  return (
    <Paper variant="outlined" sx={{ p: 3, mb: 4, borderRadius: 2 }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
        <Apartment fontSize="small" sx={{ color: "primary.main" }} />
        <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
          Selección de Laboratorio
        </Typography>
      </Box>
      <FormControl fullWidth>
        <InputLabel id="laboratorio-label">Laboratorio</InputLabel>
        <Select
          labelId="laboratorio-label"
          value={laboratorio}
          label="Laboratorio"
          onChange={onChange}
        >
          {laboratoriosFiltrados.length > 0 ? (
            laboratoriosFiltrados.map((lab) => (
              <MenuItem key={lab.id} value={lab.nombre}>
                <Box>
                  <Typography variant="body2">{lab.nombre}</Typography>
                  <Typography variant="caption" color="text.secondary">
                    Capacidad: {lab.capacidad} alumnos
                  </Typography>
                </Box>
              </MenuItem>
            ))
          ) : (
            laboratorios.map((lab) => (
              <MenuItem key={lab.id} value={lab.nombre}>
                <Box>
                  <Typography variant="body2">{lab.nombre}</Typography>
                  <Typography variant="caption" color="text.secondary">
                    Capacidad: {lab.capacidad} alumnos
                  </Typography>
                </Box>
              </MenuItem>
            ))
          )}
        </Select>
      </FormControl>
      {laboratorio && (
        <Typography variant="body2" sx={{ mt: 2, color: "text.secondary" }}>
          Laboratorio seleccionado: <strong>{laboratorio}</strong>
        </Typography>
      )}
    </Paper>
  );
}