export type AppUserRole = "Docente" | "Mantenimiento" | "Gestor";

export interface AppUser {
  role: AppUserRole;
  nombre?: string;
  apellido?: string;
  docenteId?: number;
  docenteNombre?: string;
  personalMantenimientoId?: number;
  personalMantenimientoNombre?: string;
  id?: number;
  email?: string;
  gestorNombre?: string;
}

export interface AuthResponse {
  access_token: string;
  user: {
    id: number;
    email: string;
    nombre: string;
    apellido: string;
    rol: string;
    docenteId?: number;
    personalMantenimientoId?: number;
    personalMantenimiento?: { id: number; nombre: string };
    gestorNombre?: string;
  };
}

export function getCurrentUser(): AppUser | null {
  try {
    const stored = localStorage.getItem("user");
    return stored ? (JSON.parse(stored) as AppUser) : null;
  } catch {
    return null;
  }
}

export function getRoleHome(): string {
  const user = getCurrentUser();
  if (!user) return "/";
  if (user.role === "Docente") return "/docente/mis-pedidos";
  if (user.role === "Mantenimiento") return "/mantenimiento/pedidos";
  return "/pedidos";
}

function mapBackendUser(backendUser: AuthResponse['user']): AppUser {
  return {
    role: backendUser.rol as AppUserRole,
    id: backendUser.id,
    email: backendUser.email,
    nombre: backendUser.nombre,
    apellido: backendUser.apellido,
    docenteId: backendUser.docenteId,
    docenteNombre: backendUser.nombre ? `${backendUser.nombre} ${backendUser.apellido}` : undefined,
    personalMantenimientoId: backendUser.personalMantenimientoId,
    personalMantenimientoNombre: backendUser.personalMantenimiento?.nombre,
    gestorNombre: backendUser.gestorNombre,
  };
}

export async function login(email: string, password: string): Promise<AuthResponse> {
  const response = await fetch('http://localhost:3000/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Credenciales inválidas' }));
    throw new Error(error.message || 'Credenciales inválidas');
  }
  const data: AuthResponse = await response.json();
  localStorage.setItem('access_token', data.access_token);
  const appUser = mapBackendUser(data.user);
  localStorage.setItem('user', JSON.stringify(appUser));
  return data;
}

export function logout(): void {
  localStorage.removeItem('access_token');
  localStorage.removeItem('user');
  window.location.href = '/login';
}

export function getToken(): string | null {
  return localStorage.getItem('access_token');
}

export function getTokenPayload(): Record<string, unknown> | null {
  try {
    const token = getToken();
    if (!token) return null;
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload;
  } catch {
    return null;
  }
}

export async function forgotPassword(email: string): Promise<{ message: string }> {
  const response = await fetch('http://localhost:3000/auth/forgot-password', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  });
  if (!response.ok) {
    throw new Error('Error al solicitar restablecimiento');
  }
  return response.json();
}

export async function resetPassword(email: string, newPassword: string): Promise<{ message: string }> {
  const response = await fetch('http://localhost:3000/auth/reset-password', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, newPassword }),
  });
  if (!response.ok) {
    throw new Error('Error al restablecer la contraseña');
  }
  return response.json();
}

export function isAuthenticated(): boolean {
  const token = getToken();
  if (!token) return false;
  const payload = getTokenPayload();
  if (!payload) return false;
  const exp = payload.exp as number;
  if (exp * 1000 < Date.now()) return false;
  return true;
}
