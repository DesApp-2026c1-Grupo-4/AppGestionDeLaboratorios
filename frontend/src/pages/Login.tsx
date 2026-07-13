import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Typography } from "@mui/material";
import LockResetIcon from "@mui/icons-material/LockResetOutlined";
import { getCurrentUser, getRoleHome, isAuthenticated } from "../utils/auth";
import { LoginLayout } from "../components/Login/LoginLayout";
import { LoginHeader } from "../components/Login/LoginHeader";
import { LoginCard } from "../components/Login/LoginCard";
import { LoginFooter } from "../components/Login/LoginFooter";


export function Login() {
  const navigate = useNavigate();
  const [forgotOpen, setForgotOpen] = useState(false);

  useEffect(() => {
    if (getCurrentUser() && isAuthenticated()) {
      navigate(getRoleHome(), { replace: true });
    }
  }, [navigate]);

  if (getCurrentUser() && isAuthenticated()) {
    return null;
  }

  return (
    <LoginLayout>
      <LoginHeader />
      <LoginCard onForgotPassword={() => setForgotOpen(true)} />
      <LoginFooter />
      <Dialog open={forgotOpen} onClose={() => setForgotOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ textAlign: "center" }}>
          <LockResetIcon sx={{ fontSize: 40, color: "primary.main", mb: 1 }} />
          <Typography variant="h6" component="div" sx={{ fontWeight: 600 }}>
            ¿Olvidaste tu contraseña?
          </Typography>
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ textAlign: "center" }}>
            Comunicate con el área de gestión presentando tus credenciales para restablecerla.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3, justifyContent: "center" }}>
          <Button onClick={() => setForgotOpen(false)} variant="contained" sx={{ borderRadius: 3, textTransform: "none" }}>
            Entendido
          </Button>
        </DialogActions>
      </Dialog>
    </LoginLayout>
  );
}
