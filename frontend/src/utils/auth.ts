export type AppUserRole = "Docente" | "Mantenimiento" | "Gestor";

export interface AppUser {
  role: AppUserRole;
  docenteId?: number;
  docenteNombre?: string;
  personalMantenimientoId?: number;
  personalMantenimientoNombre?: string;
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
  if (user.role === "Docente") return "/docente";
  if (user.role === "Mantenimiento") return "/mantenimiento";
  return "/gestor";
}
