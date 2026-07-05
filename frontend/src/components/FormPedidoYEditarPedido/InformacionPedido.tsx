import {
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
} from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { format, parse } from "date-fns";
import { es } from "date-fns/locale";
import { useEffect } from "react";
import { Controller, useWatch, type Control, type FieldErrors, type UseFormSetValue } from "react-hook-form";
import { getCurrentUser } from "../../utils/auth";
import { type Docente, type Actividad } from "../../types";
import { type FormPedidoFormValues } from "../../pages/FormPedido/formPedidoConfig";
import { jornadas } from "../../types";
import { getJornadaHorarioLabel } from "../../utils/jornadaHorario";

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
  laboratorioCapacidad?: number;
  setValue: UseFormSetValue<FormPedidoFormValues>;
  getValues: () => FormPedidoFormValues;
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
  laboratorioCapacidad,
  setValue,
  getValues,
  modoActividad = "desde_cero",
  onModoActividadChange,
  actividades = [],
  selectedActividadId = 0,
  onActividadChange,
}: InformacionPedidoProps) {
  const currentUser = getCurrentUser();
  const watchedLaboratorioId = useWatch({ control, name: "laboratorioId" });

  useEffect(() => {
    if (!laboratorioCapacidad) return;
    const current = Number(getValues().cantidadAlumnos);
    if (current > laboratorioCapacidad) {
      setValue("cantidadAlumnos", laboratorioCapacidad, { shouldValidate: true });
    }
  }, [watchedLaboratorioId, laboratorioCapacidad, setValue, getValues]);
  return (
    <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={es}>
      <Box sx={{ mb: 4 }}>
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
                  shouldDisableDate={(date) => date?.getDay() === 0}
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
                  {jornadas.map((j) => (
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
            <FormLabel component="legend" sx={{ fontWeight: 600, mb: 1 }}>
              Modo de creación
            </FormLabel>
            <RadioGroup
              row
              value={modoActividad}
              onChange={(e) => onModoActividadChange?.(e.target.value as "desde_cero" | "predefinida")}
            >
              <FormControlLabel value="desde_cero" control={<Radio size="small" />} label="Actividad nueva" />
              <FormControlLabel value="predefinida" control={<Radio size="small" />} label="Actividad Predefinida" />
            </RadioGroup>
          </FormControl>
        )}

        {modo === "crear" && modoActividad === "predefinida" ? (
          <FormControl fullWidth>
            <InputLabel>Actividad</InputLabel>
            <Select
              value={selectedActividadId}
              onChange={(e) => onActividadChange?.(e.target.value as number)}
              label="Actividad"
            >
              <MenuItem value={0} disabled>Seleccionar actividad...</MenuItem>
              {actividades.map((a) => (
                <MenuItem key={a.id} value={a.id}>{a.nombre}</MenuItem>
              ))}
            </Select>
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
                    <MenuItem key={lab.id} value={lab.id}>{lab.nombre}</MenuItem>
                  ))}
                </Select>
                {laboratorioDisabled && laboratorioDisabledMessage && (
                  <FormHelperText>{laboratorioDisabledMessage}</FormHelperText>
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
                if (laboratorioCapacidad && Number(value) > laboratorioCapacidad) {
                  return `Capacidad máxima del laboratorio: ${laboratorioCapacidad} alumnos`;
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
                slotProps={{ htmlInput: { min: 1, max: laboratorioCapacidad ?? undefined } }}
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