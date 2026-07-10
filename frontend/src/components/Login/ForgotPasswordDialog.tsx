import { useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Typography,
  CircularProgress,
} from "@mui/material";
import LockResetIcon from "@mui/icons-material/LockResetOutlined";
import { useSnackbar } from "../../hooks/useSnackbar";
import { forgotPassword, resetPassword } from "../../utils/auth";

interface ForgotPasswordDialogProps {
  open: boolean;
  onClose: () => void;
}

export function ForgotPasswordDialog({ open, onClose }: ForgotPasswordDialogProps) {
  const { mostrarSnackbar } = useSnackbar();
  const [step, setStep] = useState<"email" | "reset">("email");
  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRequestReset = async () => {
    if (!email || !/^\S+@\S+$/i.test(email)) {
      mostrarSnackbar("Ingresa un email válido", "error");
      return;
    }
    setLoading(true);
    try {
      await forgotPassword(email);
      setStep("reset");
      mostrarSnackbar("Código de verificación enviado (simulado)", "success");
    } catch {
      mostrarSnackbar("Error al solicitar restablecimiento", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    if (!newPassword || newPassword.length < 6) {
      mostrarSnackbar("La contraseña debe tener al menos 6 caracteres", "error");
      return;
    }
    setLoading(true);
    try {
      await resetPassword(email, newPassword);
      mostrarSnackbar("Contraseña actualizada correctamente", "success");
      handleClose();
    } catch {
      mostrarSnackbar("Error al restablecer la contraseña", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setStep("email");
    setEmail("");
    setNewPassword("");
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ textAlign: "center" }}>
        <LockResetIcon sx={{ fontSize: 40, color: "primary.main", mb: 1 }} />
        <Typography variant="h6" component="div" sx={{ fontWeight: 600 }}>
          {step === "email" ? "Restablecer contraseña" : "Nueva contraseña"}
        </Typography>
      </DialogTitle>
      <DialogContent>
        {step === "email" ? (
          <>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Ingresa tu email y te enviaremos instrucciones para restablecer tu contraseña.
            </Typography>
            <TextField
              autoFocus
              label="Email"
              type="email"
              fullWidth
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </>
        ) : (
          <>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Ingresa tu nueva contraseña.
            </Typography>
            <TextField
              autoFocus
              label="Nueva contraseña"
              type="password"
              fullWidth
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              helperText="Mínimo 6 caracteres"
            />
          </>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 3, flexDirection: "column", gap: 1 }}>
        {step === "email" ? (
          <Button
            variant="contained"
            fullWidth
            onClick={handleRequestReset}
            disabled={loading}
            sx={{ borderRadius: 3, textTransform: "none" }}
          >
            {loading ? <CircularProgress size={20} /> : "Enviar instrucciones"}
          </Button>
        ) : (
          <Button
            variant="contained"
            fullWidth
            onClick={handleResetPassword}
            disabled={loading}
            sx={{ borderRadius: 3, textTransform: "none" }}
          >
            {loading ? <CircularProgress size={20} /> : "Restablecer contraseña"}
          </Button>
        )}
        <Button
          fullWidth
          onClick={handleClose}
          sx={{ borderRadius: 3, textTransform: "none" }}
        >
          Cancelar
        </Button>
      </DialogActions>
    </Dialog>
  );
}
