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
  Typography,
  InputAdornment,
  IconButton,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import LockResetIcon from "@mui/icons-material/LockResetOutlined";
import { VisibilityOutlined, VisibilityOffOutlined } from "@mui/icons-material";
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

  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [editingPassword, setEditingPassword] = useState(false);
  const [confirmPasswordChangeOpen, setConfirmPasswordChangeOpen] = useState(false);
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
        } else {
          setForm(emptyForm);
        }
        setTouched({});
        setEditingPassword(false);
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
    if (!isEdit || editingPassword) {
      if (!form.password) e.password = "Requerido";
      else if (form.password.length < 6) e.password = "Mínimo 6 caracteres";
      if (form.password !== form.confirmPassword) e.confirmPassword = "Las contraseñas no coinciden";
    }
    return e;
  }, [form, isEdit, editingPassword]);

  const hasErrors = Object.keys(errors).length > 0;

  const handleGuardar = () => {
    const allFields = isEdit
      ? editingPassword
        ? ["nombre", "apellido", "email", "password", "confirmPassword"]
        : ["nombre", "apellido", "email"]
      : ["nombre", "apellido", "email", "password", "confirmPassword"];
    const newTouched: Record<string, boolean> = {};
    allFields.forEach((f) => { newTouched[f] = true; });
    setTouched(newTouched);
    if (hasErrors) return;

    if (isEdit) {
      const payload: Partial<CreateUsuarioPayload & { activo: boolean }> = { nombre: form.nombre, apellido: form.apellido, email: form.email };
      if (editingPassword && form.password) payload.password = form.password;
      onSave(payload, user!.id);
    } else {
      onSave({ nombre: form.nombre, apellido: form.apellido, email: form.email, password: form.password, rol: form.rol });
    }
    onClose();
  };

  const handleBlur = (field: string) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  return (
    <>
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
      <DialogTitle sx={{ fontWeight: 700, pb: 1 }}>{isEdit ? "Editar Usuario" : "Crear Usuario"}</DialogTitle>
      <DialogContent sx={{ '& .MuiOutlinedInput-root fieldset': { borderColor: 'grey.300' }, '& .MuiOutlinedInput-root:hover fieldset': { borderColor: 'grey.400' }, '& .MuiOutlinedInput-root.Mui-focused fieldset': { borderColor: 'primary.main' }, '& .MuiOutlinedInput-input': { color: 'grey.700' }, '& .MuiInputLabel-root': { color: 'grey.400' }, '& .MuiInputLabel-root.Mui-focused': { color: 'primary.main' } }}>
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
          {(!isEdit || editingPassword) && (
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
                          {showPassword ? <VisibilityOffOutlined sx={{ color: 'primary.main' }} /> : <VisibilityOutlined sx={{ color: 'primary.main' }} />}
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
                          {showConfirmPassword ? <VisibilityOffOutlined sx={{ color: 'primary.main' }} /> : <VisibilityOutlined sx={{ color: 'primary.main' }} />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  },
                }}
              />
            </>
          )}
          {isEdit && !editingPassword && (
            <Button
              variant="outlined"
              color="warning"
              startIcon={<LockResetIcon />}
              onClick={() => setConfirmPasswordChangeOpen(true)}
              sx={{ fontWeight: 700, textTransform: "none", borderColor: 'grey.300', '&:hover': { borderColor: 'grey.400' } }}
            >
              Editar contraseña
            </Button>
          )}
          {!isEdit && (
            <TextField
              select
              label="Rol"
              fullWidth
              value={form.rol}
              onChange={(e) => setForm((f) => ({ ...f, rol: e.target.value }))}
            >
              <MenuItem value="Docente">Docente</MenuItem>
              <MenuItem value="Mantenimiento">Mantenimiento</MenuItem>
            </TextField>
          )}

        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button
          onClick={onClose}
          variant="outlined"
          sx={{ fontWeight: 700, bgcolor: 'white', borderColor: 'grey.300', color: 'error.main', '&:hover': { bgcolor: 'white', borderColor: 'grey.400' } }}
        >
          Cancelar
        </Button>
        <Button
          onClick={handleGuardar}
          variant="outlined"
          sx={{ fontWeight: 700, bgcolor: 'white', borderColor: 'grey.300', color: 'primary.main', '&:hover': { bgcolor: 'white', borderColor: 'grey.400' } }}
        >
          {isEdit ? "Guardar cambios" : "Crear"}
        </Button>
      </DialogActions>
    </Dialog>

      <Dialog open={confirmPasswordChangeOpen} onClose={() => { setConfirmPasswordChangeOpen(false); }} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ textAlign: "center" }}>
          <LockResetIcon sx={{ fontSize: 40, color: "warning.main", mb: 1 }} />
          <Typography variant="h6" component="div" sx={{ fontWeight: 600 }}>
            ¿Editar contraseña?
          </Typography>
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ textAlign: "center" }}>
            Al cambiar la contraseña, el usuario perderá el acceso con la contraseña anterior.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3, justifyContent: "center", gap: 1 }}>
          <Button
            onClick={() => setConfirmPasswordChangeOpen(false)}
            variant="outlined"
            sx={{ fontWeight: 700, borderColor: 'grey.300', '&:hover': { borderColor: 'grey.400' } }}
          >
            No
          </Button>
          <Button
            onClick={() => { setConfirmPasswordChangeOpen(false); setEditingPassword(true); }}
            variant="contained"
            color="warning"
            sx={{ fontWeight: 700 }}
          >
            Sí
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
