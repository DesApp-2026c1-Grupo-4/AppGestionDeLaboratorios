import { Box, Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, Typography, FormControl, InputLabel, MenuItem, Select, FormHelperText, type SelectChangeEvent } from "@mui/material";
import type { RefObject } from "react";
import type { PersonalMantenimiento } from "../../types";

interface ModalConfirmacionAccionProps {
  open: boolean;
  accionPendiente: "aprobado" | "rechazado" | null;
  pedidoId: number;
  justificacion?: string;
  saving?: boolean;
  lastActiveRef: RefObject<HTMLElement | null>;
  personalMantenimientoList: PersonalMantenimiento[];
  personalMantenimientoSeleccionadoId: number | "";
  errorPersonalMantenimiento: string | null;
  onClose: () => void;
  onConfirmar: () => void;
  onPersonalMantenimientoChange: (event: SelectChangeEvent<number | "">) => void;
}

export function ModalConfirmacionAccion({
  open,
  accionPendiente,
  pedidoId,
  justificacion,
  saving = false,
  lastActiveRef,
  personalMantenimientoList,
  personalMantenimientoSeleccionadoId,
  errorPersonalMantenimiento,
  onClose,
  onConfirmar,
  onPersonalMantenimientoChange,
}: ModalConfirmacionAccionProps) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      slotProps={{
        transition: {
          onExited: () => {
            const lastActive = lastActiveRef.current;
            if (lastActive && document.contains(lastActive)) {
              lastActive.focus();
            }
          },
        },
      }}
    >
      <DialogTitle>{accionPendiente === "aprobado" ? "Aprobar Pedido" : "Rechazar Pedido"}</DialogTitle>
      <DialogContent>
        <DialogContentText>
          {accionPendiente === "aprobado"
            ? `¿Está seguro que desea aprobar el pedido #${pedidoId}?`
            : `¿Está seguro que desea rechazar el pedido #${pedidoId}? Esta acción no se puede deshacer.`}
        </DialogContentText>
        {accionPendiente === "aprobado" && (
          <Box sx={{ mt: 2 }}>
            <FormControl fullWidth error={Boolean(errorPersonalMantenimiento)}>
              <InputLabel id="select-personal-mantenimiento-label">Personal de mantenimiento</InputLabel>
              <Select
                labelId="select-personal-mantenimiento-label"
                label="Personal de mantenimiento"
                value={personalMantenimientoSeleccionadoId}
                onChange={onPersonalMantenimientoChange}
                sx={{ '& .MuiOutlinedInput-notchedOutline': { borderColor: 'grey.300' } }}
              >
                <MenuItem value="">Seleccione una opción</MenuItem>
                {personalMantenimientoList.map((personal) => (
                  <MenuItem key={personal.id} value={personal.id}>
                    {personal.nombre}
                  </MenuItem>
                ))}
              </Select>
              <FormHelperText sx={{ minHeight: 20 }}>
                {errorPersonalMantenimiento ?? " "}
              </FormHelperText>
            </FormControl>
          </Box>
        )}
        {justificacion && (
          <Box sx={{ mt: 2 }}>
            <Typography variant="subtitle2" color="text.secondary">
              Justificación:
            </Typography>
            <Typography variant="body2">{justificacion}</Typography>
          </Box>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} variant="outlined" sx={{ bgcolor: 'white', borderColor: 'grey.300', textTransform: 'none', fontWeight: 700 }}>
          Cancelar
        </Button>
        <Button
          onClick={onConfirmar}
          variant="contained"
          color={accionPendiente === "aprobado" ? "success" : "error"}
          disabled={saving}
          autoFocus
          sx={{ textTransform: 'none', fontWeight: 700 }}
        >
          {saving ? "Guardando..." : "Confirmar"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
