import {
  Alert,
  Box,
  Stack,
  TextField,
  FormHelperText,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  RadioGroup,
  Radio,
  FormControlLabel,
  FormLabel,
  Typography,
} from "@mui/material";
import { InfoOutlined } from "@mui/icons-material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { format, parse } from "date-fns";
import { es } from "date-fns/locale";
import { Controller, useWatch, type Control, type FieldErrors } from "react-hook-form";
import { getCurrentUser } from "../../utils/auth";
import { type Docente, type Actividad } from "../../types";
import { type FormPedidoFormValues } from "../../pages/FormPedido/formPedidoConfig";
import { getJornadaHorarioLabel, getJornadasDisponibles } from "../../utils/jornadaHorario";

interface InformacionPedidoProps {
  control: Control<FormPedidoFormValues>;
  errors: FieldErrors<FormPedidoFormValues>;
  laboratorios: { id: number; nombre: string; capacidad: number; edificio: { id: number; nombre: string; ubicacion: string } }[];
  docentes?: Docente[];
  modo: "crear" | "editar";
  nombreDocente?: string;
  laboratorioDisabled?: boolean;
  laboratorioDisabledMessage?: string;
  laboratorioError?: string;
  modoActividad?: "desde_cero" | "predefinida";
  onModoActividadChange?: (val: "desde_cero" | "predefinida") => void;
  actividades?: Actividad[];
  selectedActividadId?: number;
  onActividadChange?: (id: number) => void;
}

export function InformacionPedido({
  control,
  errors,
  laboratorios,
  docentes = [],
  modo,
  nombreDocente,
  laboratorioDisabled = false,
  laboratorioDisabledMessage,
  modoActividad = "desde_cero",
  onModoActividadChange,
  actividades = [],
  selectedActividadId = 0,
  onActividadChange,
}: InformacionPedidoProps) {
  const currentUser = getCurrentUser();
  const watchedLaboratorioId = useWatch({ control, name: "laboratorioId" });
  const watchedFecha = useWatch({ control, name: "fecha" });
  const watchedJornada = useWatch({ control, name: "jornada" });
  const actividadPredefinidaDisabled = !watchedFecha || !watchedJornada;
  const jornadasDisponibles = getJornadasDisponibles(watchedFecha);
  return (
    <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={es}>
      <Box sx={{ mb: 4,
          '& .MuiOutlinedInput-root fieldset, & .MuiPickersInput-root fieldset': { borderColor: 'grey.300' },
          '& .MuiOutlinedInput-root:hover fieldset, & .MuiPickersInput-root:hover fieldset': { borderColor: 'grey.400' },
          '& .MuiOutlinedInput-root.Mui-focused fieldset, & .MuiPickersInput-root.Mui-focused fieldset': { borderColor: 'primary.main' },
          '& .MuiOutlinedInput-root.Mui-disabled fieldset, & .MuiPickersInput-root.Mui-disabled fieldset': { borderColor: 'grey.200' },
          '& .MuiOutlinedInput-root.Mui-disabled .MuiOutlinedInput-input, & .MuiPickersInput-root.Mui-disabled .MuiPickersInput-input': { color: 'grey.400' },
          '& .MuiInputLabel-root': { color: 'grey.400' },
          '& .MuiInputLabel-root.Mui-focused': { color: 'primary.main' },
          '& .MuiInputLabel-root.Mui-disabled': { color: 'grey.200' },
          '& .MuiOutlinedInput-input, & .MuiInputBase-input, & .MuiPickersInput-input': { color: 'grey.700' },
          '& .MuiSelect-icon': { color: 'grey.600' },
          '& .MuiSelect-icon.Mui-disabled': { color: 'grey.300' },
        }}>
        <Stack spacing={3}>
          <Box sx={{ display: "flex", gap: 3, flexDirection: { xs: "column", sm: "row" } }}>
            <Controller
              name="fecha"
              control={control}
              rules={{
                required: "La fecha es obligatoria",
                validate: (value) => {
                  if (!value) return true;
                  const [year, month, day] = value.split("-").map(Number);
                  const fechaSeleccionada = new Date(year, month - 1, day);
                  const hoy = new Date();
                  const fechaHoy = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
                  if (fechaSeleccionada.getDay() === 0) {
                    return "Los domingos no están habilitados para pedidos";
                  }
                  return fechaSeleccionada >= fechaHoy || "La fecha debe ser hoy o posterior";
                },
              }}
              render={({ field }) => (
                <DatePicker
                  {...field}
                  label="Fecha"
                  format="dd/MM/yyyy"
                  value={field.value ? parse(field.value, "yyyy-MM-dd", new Date()) : null}
                  onChange={(newValue) => {
                    if (newValue) {
                      field.onChange(format(newValue, "yyyy-MM-dd"));
                    } else {
                      field.onChange("");
                    }
                  }}
                  shouldDisableDate={(date) => {
                    if (!date) return false;
                    if (date.getDay() === 0) return true;
                    const hoy = new Date();
                    const hoyDate = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
                    const dateDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
                    if (dateDate.getTime() === hoyDate.getTime() && hoy.getHours() >= 18) return true;
                    return false;
                  }}
                  slotProps={{
                    textField: {
                      fullWidth: true,
                      error: !!errors.fecha,
                      helperText: errors.fecha?.message as string,
                    },
                  }}
                  minDate={new Date()}
                />
              )}
            />

          <Controller
            name="jornada"
            control={control}
            rules={{ required: "Debe seleccionar una jornada" }}
            render={({ field }) => (
              <FormControl fullWidth error={!!errors.jornada}>
                <InputLabel id="jornada-label">Jornada</InputLabel>
                <Select
                  {...field}
                  labelId="jornada-label"
                  label="Jornada"
                  value={field.value || ""}
                >
                  {jornadasDisponibles.map((j) => (
                    <MenuItem key={j} value={j}>{getJornadaHorarioLabel(j)}</MenuItem>
                  ))}
                </Select>
                {errors.jornada && <FormHelperText>{errors.jornada.message as string}</FormHelperText>}
              </FormControl>
            )}
          />
        </Box>

        {modo === "editar" ? (
          <TextField
            fullWidth
            label="Docente"
            value={nombreDocente || ""}
            disabled
            helperText="El docente no puede ser modificado"
          />
        ) : (
          // Si el usuario es Docente y estamos en modo crear, no mostramos el selector
          currentUser?.role === "Docente" ? null : (
            <Controller
              name="docenteId"
              control={control}
              rules={{
                required: "Debe seleccionar un docente",
                validate: (value) => !value || value === 0 ? "Debe seleccionar un docente" : true
              }}
              render={({ field }) => (
                <FormControl fullWidth error={!!errors.docenteId}>
                  <InputLabel id="docente-label">Docente</InputLabel>
                  <Select
                    {...field}
                    labelId="docente-label"
                    label="Docente"
                    value={field.value || ""}
                  >
                    {docentes.map((docente) => (
                      <MenuItem key={docente.id} value={docente.id}>{docente.nombre}</MenuItem>
                    ))}
                  </Select>
                  {errors.docenteId && <FormHelperText>{errors.docenteId.message as string}</FormHelperText>}
                </FormControl>
              )}
            />
          )
        )}

        {modo === "crear" && (
          <FormControl component="fieldset">
            <FormLabel component="legend" sx={{ fontWeight: 600, mb: 1, color: 'primary.main' }}>
              Modo de creación
            </FormLabel>
            <RadioGroup
              row
              value={modoActividad}
              onChange={(e) => onModoActividadChange?.(e.target.value as "desde_cero" | "predefinida")}
              sx={{ '& .MuiFormControlLabel-label': { fontWeight: 500, color: 'grey.600' } }}
            >
              <FormControlLabel value="desde_cero" control={<Radio size="small" sx={{ '&.Mui-checked': { color: 'primary.main' } }} />} label="Actividad nueva" />
              <FormControlLabel value="predefinida" control={<Radio size="small" sx={{ '&.Mui-checked': { color: 'primary.main' } }} />} label="Actividad Predefinida" />
            </RadioGroup>
          </FormControl>
        )}

        {modo === "crear" && modoActividad === "predefinida" ? (
          <FormControl fullWidth>
            <InputLabel>Actividad</InputLabel>
            <Select
              value={selectedActividadId || ""}
              onChange={(e) => onActividadChange?.(e.target.value as number)}
              label="Actividad"
              disabled={actividadPredefinidaDisabled}
            >
              <MenuItem value={0} disabled sx={{ color: 'grey.400' }}>Seleccionar actividad...</MenuItem>
              {actividades.map((a) => (
                <MenuItem key={a.id} value={a.id}>{a.nombre}</MenuItem>
              ))}
            </Select>
            {actividadPredefinidaDisabled && (
              <Alert severity="info" icon={<InfoOutlined fontSize="small" />} sx={{ width: 'fit-content', mt: 0.5, py: 0, px: 0.75, '& .MuiAlert-message': { py: 0, px: 0 }, '& .MuiAlert-icon': { py: 0, mr: 0.5 } }}>
                <Typography variant="caption">Seleccione fecha y jornada primero</Typography>
              </Alert>
            )}
          </FormControl>
        ) : (
          <Controller
            name="actividad"
            control={control}
            rules={{
              required: "La actividad es obligatoria",
              validate: (value) => value.replace(/\s/g, "").length >= 3 || "La actividad debe tener al menos 3 caracteres",
            }}
            render={({ field }) => (
              <TextField
                {...field}
                fullWidth
                label="Actividad"
                error={!!errors.actividad}
                helperText={errors.actividad?.message as string}
                placeholder="Ej: Práctica de química orgánica"
              />
            )}
          />
        )}

        <Box sx={{ display: "flex", gap: 3, flexDirection: { xs: "column", sm: "row" } }}>
          <Controller
            name="laboratorioId"
            control={control}
            rules={{
              required: "Debe seleccionar un laboratorio",
              validate: (value) => !value || value === 0 ? "Debe seleccionar un laboratorio" : true
            }}
            render={({ field }) => (
              <FormControl fullWidth error={!!errors.laboratorioId}>
                <InputLabel id="laboratorio-label">Laboratorio</InputLabel>
                <Select
                  {...field}
                  labelId="laboratorio-label"
                  label="Laboratorio"
                  value={field.value || ""}
                  disabled={laboratorioDisabled}
                >
                  {laboratorios.map((lab) => (
                    <MenuItem key={lab.id} value={lab.id}>
                      <Box>
                        <Typography variant="body2">{lab.nombre}</Typography>
                        <Typography variant="caption" color="text.secondary">
                          Capacidad: {lab.capacidad} alumnos
                        </Typography>
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
                {laboratorioDisabled && laboratorioDisabledMessage && (
                  <Alert severity="info" icon={<InfoOutlined fontSize="small" />} sx={{ width: 'fit-content', mt: 0.5, py: 0, px: 0.75, '& .MuiAlert-message': { py: 0, px: 0 }, '& .MuiAlert-icon': { py: 0, mr: 0.5 } }}>
                    <Typography variant="caption">{laboratorioDisabledMessage}</Typography>
                  </Alert>
                )}
                {errors.laboratorioId && <FormHelperText>{errors.laboratorioId.message as string}</FormHelperText>}
              </FormControl>
            )}
          />

          <Controller
            name="cantidadAlumnos"
            control={control}
            rules={{
              required: "La cantidad de alumnos es obligatoria",
              validate: (value) => {
                if (!value || Number(value) < 1) return "La cantidad debe ser al menos 1";
                const lab = laboratorios.find(l => l.id === watchedLaboratorioId);
                if (lab && Number(value) > lab.capacidad) {
                  return `La cantidad de alumnos (${value}) supera la capacidad del laboratorio (${lab.capacidad})`;
                }
                return true;
              },
            }}
            render={({ field }) => (
              <TextField
                {...field}
                fullWidth
                label="Cantidad de Alumnos"
                type="number"
                error={!!errors.cantidadAlumnos}
                helperText={errors.cantidadAlumnos?.message as string}
                slotProps={{ htmlInput: { min: 1 } }}
              />
            )}
          />
        </Box>

        <Controller
          name="comentarios"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              fullWidth
              label="Comentarios"
              multiline
              rows={3}
              placeholder="Información adicional opcional..."
            />
          )}
        />
      </Stack>
      </Box>
    </LocalizationProvider>
  );
}