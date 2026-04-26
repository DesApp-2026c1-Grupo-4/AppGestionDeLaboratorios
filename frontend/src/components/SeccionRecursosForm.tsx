import { type KeyboardEvent } from "react";
import {
  Box,
  Button,
  Card,
  CardContent,
  Divider,
  FormHelperText,
  IconButton,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import AddIcon from "@mui/icons-material/Add";
import { type FieldArrayWithId, type UseFormRegister } from "react-hook-form";
import {
  CAMPO_BORRADOR_POR_SECCION,
  type FormPedidoFormValues,
  type NombreArrayRecurso,
  type NuevoRecurso,
  type SeccionRecurso,
} from "../pages/FormPedido/formPedidoConfig";

type SeccionRecursosProps = {
  seccion: SeccionRecurso;
  titulo: string;
  items: FieldArrayWithId<FormPedidoFormValues, NombreArrayRecurso, "id">[];
  append: () => Promise<void>;
  remove: (index: number) => void;
  register: UseFormRegister<FormPedidoFormValues>;
  errorNombre: string;
  errorCantidad: string;
  errorLista: string;
  blockMinusKey: (e: KeyboardEvent<HTMLInputElement>) => void;
  getValidacionRecurso: (
    seccion: SeccionRecurso,
    campo: keyof NuevoRecurso
  ) => (value: string) => boolean | string;
};

export function SeccionRecursos({
  seccion,
  titulo,
  items,
  append,
  remove,
  register,
  errorNombre,
  errorCantidad,
  errorLista,
  blockMinusKey,
  getValidacionRecurso,
}: SeccionRecursosProps) {
  return (
    <Box sx={{ mb: 4 }}>
      <Divider sx={{ mb: 4 }} />
      <Typography variant="h6" gutterBottom sx={{ mb: 1 }}>
        {titulo}
      </Typography>
      {errorLista && (
        <FormHelperText error sx={{ mb: 2, fontSize: "0.875rem" }}>
          {errorLista}
        </FormHelperText>
      )}

      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={2}
        sx={{ mb: 2, mt: errorLista ? 0 : 2 }}
      >
        <TextField
          fullWidth
          label={`Nombre de ${seccion}`}
          {...register(`${CAMPO_BORRADOR_POR_SECCION[seccion]}.nombre` as const, {
            validate: getValidacionRecurso(seccion, "nombre"),
          })}
          error={Boolean(errorNombre)}
          helperText={errorNombre}
        />
        <TextField
          label="Cantidad"
          type="number"
          onKeyDown={blockMinusKey}
          error={Boolean(errorCantidad)}
          helperText={errorCantidad}
          slotProps={{
            htmlInput: { min: 1 },
            formHelperText: { sx: { whiteSpace: "nowrap" } },
          }}
          sx={{ minWidth: { xs: "100%", sm: 200 }, width: { xs: "100%", sm: "auto" } }}
          {...register(`${CAMPO_BORRADOR_POR_SECCION[seccion]}.cantidad` as const, {
            validate: getValidacionRecurso(seccion, "cantidad"),
          })}
        />
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => void append()}
          sx={{ minWidth: 150, height: { xs: 48, sm: 56 } }}
        >
          Agregar
        </Button>
      </Stack>

      {items.length > 0 && (
        <Stack spacing={1}>
          {items.map((item, index) => (
            <Card key={item.id} variant="outlined">
              <CardContent
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  py: 1.5,
                  "&:last-child": { pb: 1.5 },
                }}
              >
                <Box>
                  <Typography variant="body1">{item.nombre}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Cantidad: {item.cantidad}
                  </Typography>
                </Box>
                <IconButton
                  color="error"
                  onClick={() => remove(index)}
                  size="small"
                >
                  <DeleteIcon />
                </IconButton>
              </CardContent>
            </Card>
          ))}
        </Stack>
      )}
    </Box>
  );
}
