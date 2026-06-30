import { useState, useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { Paper, TextField, Box, Typography, InputAdornment, IconButton, FormControlLabel, Checkbox, Link, Button, CircularProgress } from "@mui/material";
import PersonIcon from "@mui/icons-material/PersonOutlined";
import LockIcon from "@mui/icons-material/LockOutlined";
import VisibilityIcon from "@mui/icons-material/VisibilityOutlined";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOffOutlined";
import { useSnackbar } from "../../hooks/useSnackbar";
import { login, getRoleHome } from "../../utils/auth";
import { useNavigate } from "react-router-dom";

interface LoginFormValues {
  email: string;
  password: string;
}

interface LoginCardProps {
  onForgotPassword?: () => void;
}

export function LoginCard({ onForgotPassword }: LoginCardProps) {
  const navigate = useNavigate();
  const { mostrarSnackbar } = useSnackbar();
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [rememberEmail, setRememberEmail] = useState(false);
  const { control, handleSubmit, setValue, formState: { errors } } = useForm<LoginFormValues>({
    defaultValues: { email: "", password: "" },
  });

  useEffect(() => {
    const saved = localStorage.getItem("remembered_email");
    if (saved) {
      setValue("email", saved);
      setRememberEmail(true);
    }
  }, [setValue]);

  const onSubmit = async (data: LoginFormValues) => {
    setLoading(true);
    try {
      await login(data.email, data.password);
      if (rememberEmail) {
        localStorage.setItem("remembered_email", data.email);
      } else {
        localStorage.removeItem("remembered_email");
      }
      mostrarSnackbar("Inicio de sesión exitoso", "success");
      navigate(getRoleHome(), { replace: true });
    } catch (err) {
      mostrarSnackbar(
        err instanceof Error ? err.message : "Error al iniciar sesión",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Paper
      elevation={0}
      sx={{
        borderRadius: 4,
        p: { xs: 3, sm: 4 },
        backgroundColor: "rgba(255,255,255,0.92)",
        backdropFilter: "blur(10px)",
        boxShadow: "0 10px 40px rgba(0,0,0,0.08)",
      }}
    >
      <Box
        component="form"
        onSubmit={handleSubmit(onSubmit)}
        sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}
      >
        <Typography variant="h6" sx={{ fontWeight: 600, textAlign: "center", fontSize: "1.125rem" }}>
          Iniciar sesión
        </Typography>
        <Controller
          name="email"
          control={control}
          rules={{
            required: "El email es obligatorio",
            pattern: { value: /^\S+@\S+$/i, message: "Email inválido" },
          }}
          render={({ field }) => (
            <TextField
              {...field}
              label="Email"
              type="email"
              size="small"
              fullWidth
              required
              autoFocus
              error={!!errors.email}
              helperText={errors.email?.message}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <PersonIcon color="action" />
                    </InputAdornment>
                  ),
                },
              }}
            />
          )}
        />
        <Controller
          name="password"
          control={control}
          rules={{ required: "La contraseña es obligatoria" }}
          render={({ field }) => (
            <TextField
              {...field}
              label="Contraseña"
              type={passwordVisible ? "text" : "password"}
              size="small"
              fullWidth
              required
              error={!!errors.password}
              helperText={errors.password?.message}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockIcon color="action" />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setPasswordVisible(!passwordVisible)}
                        edge="end"
                        size="small"
                      >
                        {passwordVisible ? <VisibilityOffIcon /> : <VisibilityIcon />}
                      </IconButton>
                    </InputAdornment>
                  ),
                },
              }}
            />
          )}
        />
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <FormControlLabel
            control={
              <Checkbox
                size="small"
                checked={rememberEmail}
                onChange={(e) => setRememberEmail(e.target.checked)}
              />
            }
            label="Recordarme"
            slotProps={{ typography: { sx: { fontSize: "0.9rem" } } }}
          />
          <Link
            component="button"
            type="button"
            variant="body2"
            onClick={onForgotPassword}
            sx={{ color: "primary.main", textDecoration: "none", cursor: "pointer", background: "none", border: "none", fontFamily: "inherit", fontSize: "0.8rem" }}
          >
            ¿Olvidaste tu contraseña?
          </Link>
        </Box>
        <Button
          type="submit"
          variant="contained"
          size="large"
          fullWidth
          disabled={loading}
          sx={{
            height: 50,
            borderRadius: 3,
            textTransform: "none",
            fontSize: "0.9rem",
            fontWeight: 600,
          }}
        >
          {loading ? <CircularProgress size={24} color="inherit" /> : "Ingresar"}
        </Button>
      </Box>
    </Paper>
  );
}
