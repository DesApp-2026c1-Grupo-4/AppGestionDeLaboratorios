import { type KeyboardEvent } from "react";
import {
  Box,
  FormControl,
  FormHelperText,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { Controller, type Control, type UseFormRegister } from "react-hook-form";
import { jornadas, type Docente, type Laboratorio } from "../types";
import { type FormPedidoFormValues } from "../pages/FormPedido/formPedidoConfig";

type ErrorMessages = {
  fecha: string;
  cantidadAlumnos: string;
  docenteId: string;
  actividad: string;
  laboratorioId: string;
  jornada: string;
};

type FormInformacionGeneralProps = {
  control: Control<FormPedidoFormValues>;
  register: UseFormRegister<FormPedidoFormValues>;
  errorMessages: ErrorMessages;
  fechaMinima: string;
  minTextoLargo: number;
  blockMinusKey: (e: KeyboardEvent<HTMLInputElement>) => void;
  docentes: Docente[];
  laboratorios: Laboratorio[];
};

export function FormInformacionGeneral({
  control,
  register,
  errorMessages,
  fechaMinima,
  minTextoLargo,
  blockMinusKey,
  docentes,
  laboratorios,
}: FormInformacionGeneralProps) {
  return (
    <Box sx={{ mb: 4 }}>
      <Typography variant="h6" gutterBottom sx={{ mb: 3 }}>
        Información General
      </Typography>

      <Stack spacing={3}>
        <Box
          sx={{
            display: "flex",
            gap: 3,
            flexDirection: { xs: "column", sm: "row" },
          }}
        >
          <TextField
            fullWidth
            label="Fecha"
            type="date"
            error={Boolean(errorMessages.fecha)}
            helperText={errorMessages.fecha}
            required
            slotProps={{
              inputLabel: { shrink: true },
              htmlInput: { min: fechaMinima },
            }}
            {...register("fecha", {
              required: "La fecha es obligatoria y debe ser hoy o posterior.",
              validate: (value) =>
                value >= fechaMinima || "La fecha es obligatoria y debe ser hoy o posterior.",
            })}
          />

          <TextField
            fullWidth
            label="Cantidad de Alumnos"
            type="number"
            onKeyDown={blockMinusKey}
            error={Boolean(errorMessages.cantidadAlumnos)}
            helperText={errorMessages.cantidadAlumnos}
            slotProps={{ htmlInput: { min: 1 } }}
            required
            {...register("cantidadAlumnos", {
              required: "La cantidad de alumnos debe ser mayor o igual a 1.",
              setValueAs: (value) => (value === "" ? "" : Number(value)),
              validate: (value) =>
                (value !== "" && Number(value) >= 1) ||
                "La cantidad de alumnos debe ser mayor o igual a 1.",
            })}
          />
        </Box>

        <Controller
          name="docenteId"
          control={control}
          rules={{ 
            validate: (value) => (value && value !== 0) || "Debe seleccionar un docente." 
          }}
          render={({ field }) => (
            <FormControl
              fullWidth
              required
              error={Boolean(errorMessages.docenteId)}
            >
              <InputLabel id="docente-label">Docente</InputLabel>
              <Select
                {...field}
                value={field.value || ""}
                labelId="docente-label"
                id="docente-select"
                label="Docente"
              >
                {docentes.map((docente) => (
                  <MenuItem key={docente.id} value={docente.id}>
                    {docente.nombre}
                  </MenuItem>
                ))}
              </Select>
              {errorMessages.docenteId && <FormHelperText>{errorMessages.docenteId}</FormHelperText>}
            </FormControl>
          )}
        />

        <TextField
          fullWidth
          label="Actividad"
          error={Boolean(errorMessages.actividad)}
          helperText={errorMessages.actividad}
          placeholder="Ej: Práctica de química orgánica"
          required
          {...register("actividad", {
            required: "La actividad debe tener al menos 3 caracteres.",
            validate: (value) =>
              value.replace(/\s/g, "").length >= minTextoLargo ||
              "La actividad debe tener al menos 3 caracteres.",
          })}
        />

        <Box
          sx={{
            display: "flex",
            gap: 3,
            flexDirection: { xs: "column", sm: "row" },
          }}
        >
          <Controller
            name="laboratorioId"
            control={control}
            rules={{ 
              validate: (value) => (value && value !== 0) || "Debe seleccionar un laboratorio." 
            }}
            render={({ field }) => (
              <FormControl
                fullWidth
                required
                error={Boolean(errorMessages.laboratorioId)}
              >
                <InputLabel id="laboratorio-label">Laboratorio</InputLabel>
                <Select
                  {...field}
                  value={field.value || ""}
                  labelId="laboratorio-label"
                  id="laboratorio-select"
                  label="Laboratorio"
                >
                  {laboratorios.map((lab) => (
                    <MenuItem key={lab.id} value={lab.id}>
                      {lab.nombre}
                    </MenuItem>
                  ))}
                </Select>
                {errorMessages.laboratorioId && <FormHelperText>{errorMessages.laboratorioId}</FormHelperText>}
              </FormControl>
            )}
          />

          <Controller
            name="jornada"
            control={control}
            rules={{ required: "Debe seleccionar una jornada." }}
            render={({ field }) => (
              <FormControl
                fullWidth
                required
                error={Boolean(errorMessages.jornada)}
              >
                <InputLabel id="jornada-label">Jornada</InputLabel>
                <Select
                  {...field}
                  labelId="jornada-label"
                  id="jornada-select"
                  label="Jornada"
                  onBlur={field.onBlur}
                >
                  {jornadas.map((jornada) => (
                    <MenuItem key={jornada} value={jornada}>
                      {jornada}
                    </MenuItem>
                  ))}
                </Select>
                {errorMessages.jornada && <FormHelperText>{errorMessages.jornada}</FormHelperText>}
              </FormControl>
            )}
          />
        </Box>

        <TextField
          fullWidth
          label="Comentarios"
          multiline
          rows={3}
          placeholder="Información adicional opcional..."
          {...register("comentarios")}
        />
      </Stack>
    </Box>
  );
}