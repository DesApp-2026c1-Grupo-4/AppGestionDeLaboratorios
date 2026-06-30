import { useState, useEffect, useRef } from "react";
import { Alert, Button, CircularProgress, FormControl, InputLabel, MenuItem, Paper, Select, Box, Typography, useTheme } from "@mui/material";
import { ApartmentOutlined, SaveOutlined } from "@mui/icons-material";
import type { SelectChangeEvent } from "@mui/material";

interface Laboratorio {
  id: number;
  nombre: string;
  capacidad: number;
}

interface SelectorLaboratorioProps {
  laboratorios: Laboratorio[];
  laboratoriosFiltrados: Laboratorio[];
  laboratorioInicial: string;
  capacidadRequerida: number;
  editable?: boolean;
  mensajeGuardado?: string;
  onGuardarLaboratorio: (laboratorio: string) => Promise<void> | void;
  onHayCambiosSinGuardar: (hayCambios: boolean) => void;
}

export function SelectorLaboratorio({
  laboratorios,
  laboratoriosFiltrados,
  laboratorioInicial,
  capacidadRequerida,
  editable = true,
  mensajeGuardado,
  onGuardarLaboratorio,
  onHayCambiosSinGuardar,
}: SelectorLaboratorioProps) {
  const theme = useTheme();
  const [laboratorioBorrador, setLaboratorioBorrador] = useState<string | null>(null);
  const [sinGuardar, setSinGuardar] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const onHayCambiosSinGuardarRef = useRef(onHayCambiosSinGuardar);
  const laboratorio = laboratorioBorrador ?? laboratorioInicial;

  useEffect(() => {
    onHayCambiosSinGuardarRef.current = onHayCambiosSinGuardar;
  }, [onHayCambiosSinGuardar]);

  const laboratorioSeleccionado = laboratorios.find(l => l.nombre === laboratorio);
  const tieneCapacidadInsuficiente = laboratorioSeleccionado && laboratorioSeleccionado.capacidad < capacidadRequerida;

  const handleChange = (event: SelectChangeEvent<string>) => {
    const newValue = event.target.value;
    setLaboratorioBorrador(newValue);
    const hayCambios = newValue !== laboratorioInicial;
    setSinGuardar(hayCambios);
    onHayCambiosSinGuardar(hayCambios);
  };

  const handleGuardar = async () => {
    setGuardando(true);
    try {
      await onGuardarLaboratorio(laboratorio);
      setLaboratorioBorrador(null);
      setSinGuardar(false);
      onHayCambiosSinGuardar(false);
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Paper 
      variant="outlined" 
      sx={{ 
        p: 3, 
        mb: 4, 
        borderRadius: 2,
        borderColor: tieneCapacidadInsuficiente ? theme.palette.error.main : 'grey.300',
        bgcolor: tieneCapacidadInsuficiente ? "error.lighter" : "white"
      }}
    >
      <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
        <ApartmentOutlined fontSize="small" sx={{ color: "primary.main" }} />
        <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'primary.main' }}>
          Selección de Laboratorio
        </Typography>
      </Box>
      <FormControl fullWidth disabled={!editable}>
        <InputLabel id="laboratorio-label" sx={{ color: 'grey.400', '&.Mui-focused': { color: 'primary.main' } }}>Laboratorio</InputLabel>
        <Select
          labelId="laboratorio-label"
          value={laboratorio}
          label="Laboratorio"
          onChange={handleChange}
          disabled={!editable}
          sx={{ '& .MuiOutlinedInput-notchedOutline': { borderColor: 'grey.300' }, bgcolor: 'white' }}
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
            <MenuItem disabled value="">
              <Typography variant="body2" color="text.secondary">
                No hay laboratorios compatibles con los equipos del pedido
              </Typography>
            </MenuItem>
          )}
        </Select>
      </FormControl>
<Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mt: 2 }}>
          {laboratorio && (
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              Laboratorio seleccionado: <strong>{laboratorio}</strong>
            </Typography>
          )}
          {editable && (
            <Button
              variant="outlined"
              startIcon={guardando ? <CircularProgress size={16} color="inherit" /> : <SaveOutlined fontSize="small" />}
              onClick={handleGuardar}
              disabled={!sinGuardar || guardando}
              sx={{ textTransform: 'none', bgcolor: 'white', borderColor: 'grey.300', fontWeight: 700 }}
            >
              Guardar cambio
            </Button>
          )}
</Box>
        {mensajeGuardado && (
          <Alert severity="success" sx={{ mt: 1 }}>
            {mensajeGuardado}
          </Alert>
        )}
    </Paper>
  );
}