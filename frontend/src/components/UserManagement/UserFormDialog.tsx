import { useState, useEffect, useRef, useMemo } from "react";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
  MenuItem,
  InputAdornment,
  IconButton,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import type { UsuarioAdmin, CreateUsuarioPayload } from "../../types";

interface UserFormDialogProps {
  open: boolean;
  user: UsuarioAdmin | null;
  onClose: () => void;
  onSave: (data: CreateUsuarioPayload | Partial<CreateUsuarioPayload & { activo: boolean }>, id?: number) => void;
}

const emptyForm = { nombre: "", apellido: "", email: "", password: "", confirmPassword: "", rol: "Docente" };

export function UserFormDialog({ open, user, onClose, onSave }: UserFormDialogProps) {
  const isEdit = !!user;
  const isMobile = useMediaQuery(useTheme().breakpoints.down("sm"));
  const [form, setForm] = useState(emptyForm);
  const [activo, setActivo] = useState(true);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const wasOpen = useRef(false);
  const lastActiveRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (open && !wasOpen.current) {
      lastActiveRef.current = document.activeElement as HTMLElement | null;
    }
  }, [open]);

  useEffect(() => {
    let t: ReturnType<typeof setTimeout> | null = null;
    if (open && !wasOpen.current) {
      t = setTimeout(() => {
        if (user) {
          setForm({
            nombre: user.nombre,
            apellido: user.apellido,
            email: user.email,
            password: "",
            confirmPassword: "",
            rol: user.rol,
          });
          setActivo(user.activo);
        } else {
          setForm(emptyForm);
          setActivo(true);
        }
        setTouched({});
      }, 0);
    }
    wasOpen.current = open;
    return () => {
      if (t) clearTimeout(t);
    };
  }, [open, user]);

  const errors = useMemo(() => {
    const e: Record<string, string> = {};
    if (!form.nombre.trim()) e.nombre = "Requerido";
    if (!form.apellido.trim()) e.apellido = "Requerido";
    if (!form.email.trim()) e.email = "Requerido";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = "Email inválido";
    if (!isEdit) {
      if (!form.password) e.password = "Requerido";
      else if (form.password.length < 6) e.password = "Mínimo 6 caracteres";
      if (form.password !== form.confirmPassword) e.confirmPassword = "Las contraseñas no coinciden";
    }
    return e;
  }, [form, isEdit]);

  const hasErrors = Object.keys(errors).length > 0;

  const handleGuardar = () => {
    const allFields = isEdit
      ? ["nombre", "apellido", "email"]
      : ["nombre", "apellido", "email", "password", "confirmPassword"];
    const newTouched: Record<string, boolean> = {};
    allFields.forEach((f) => { newTouched[f] = true; });
    setTouched(newTouched);
    if (hasErrors) return;

    if (isEdit) {
      onSave({ nombre: form.nombre, apellido: form.apellido, email: form.email, rol: form.rol, activo }, user!.id);
    } else {
      onSave({ nombre: form.nombre, apellido: form.apellido, email: form.email, password: form.password, rol: form.rol });
    }
    onClose();
  };

  const handleBlur = (field: string) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      fullScreen={isMobile}
      slotProps={{
        transition: {
          onExited: () => {
            const lastActive = lastActiveRef.current;
            if (lastActive && document.contains(lastActive)) lastActive.focus();
          },
        },
      }}
    >
      <DialogTitle>{isEdit ? "Editar Usuario" : "Crear Usuario"}</DialogTitle>
      <DialogContent>
        <Stack spacing={2.5} sx={{ mt: 1 }}>
          <TextField
            label="Nombre"
            fullWidth
            value={form.nombre}
            onChange={(e) => setForm((f) => ({ ...f, nombre: e.target.value }))}
            onBlur={() => handleBlur("nombre")}
            error={touched.nombre && !!errors.nombre}
            helperText={touched.nombre && errors.nombre ? errors.nombre : ""}
          />
          <TextField
            label="Apellido"
            fullWidth
            value={form.apellido}
            onChange={(e) => setForm((f) => ({ ...f, apellido: e.target.value }))}
            onBlur={() => handleBlur("apellido")}
            error={touched.apellido && !!errors.apellido}
            helperText={touched.apellido && errors.apellido ? errors.apellido : ""}
          />
          <TextField
            label="Email"
            type="email"
            fullWidth
            value={form.email}
            onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            onBlur={() => handleBlur("email")}
            error={touched.email && !!errors.email}
            helperText={touched.email && errors.email ? errors.email : ""}
          />
          {!isEdit && (
            <>
              <TextField
                label="Contraseña"
                type={showPassword ? "text" : "password"}
                fullWidth
                value={form.password}
                onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                onBlur={() => handleBlur("password")}
                error={touched.password && !!errors.password}
                helperText={touched.password && errors.password ? errors.password : ""}
                slotProps={{
                  input: {
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton onClick={() => setShowPassword((p) => !p)} edge="end" size="small">
                          {showPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  },
                }}
              />
              <TextField
                label="Confirmar contraseña"
                type={showConfirmPassword ? "text" : "password"}
                fullWidth
                value={form.confirmPassword}
                onChange={(e) => setForm((f) => ({ ...f, confirmPassword: e.target.value }))}
                onBlur={() => handleBlur("confirmPassword")}
                error={touched.confirmPassword && !!errors.confirmPassword}
                helperText={touched.confirmPassword && errors.confirmPassword ? errors.confirmPassword : ""}
                slotProps={{
                  input: {
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton onClick={() => setShowConfirmPassword((p) => !p)} edge="end" size="small">
                          {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  },
                }}
              />
            </>
          )}
          <TextField
            select
            label="Rol"
            fullWidth
            value={form.rol}
            onChange={(e) => setForm((f) => ({ ...f, rol: e.target.value }))}
          >
            <MenuItem value="Docente">Docente</MenuItem>
            <MenuItem value="Mantenimiento">Mantenimiento</MenuItem>
            <MenuItem value="Gestor">Gestor</MenuItem>
          </TextField>

        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} variant="outlined">
          Cancelar
        </Button>
        <Button onClick={handleGuardar} variant="contained">
          {isEdit ? "Guardar cambios" : "Crear"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
