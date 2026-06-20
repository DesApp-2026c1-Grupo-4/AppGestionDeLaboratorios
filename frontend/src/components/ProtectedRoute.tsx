import { Navigate } from "react-router-dom";
import type { ReactNode } from "react";
import type { AppUserRole } from "../utils/auth";
import { getCurrentUser, getTokenPayload, logout } from "../utils/auth";

interface ProtectedRouteProps {
  children: ReactNode;
  allowedRoles?: AppUserRole | AppUserRole[];
}

export function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const user = getCurrentUser();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const payload = getTokenPayload();
  if (!payload || (payload.exp as number) * 1000 < Date.now()) {
    logout();
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles) {
    const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];
    if (!roles.includes(user.role)) {
      return <Navigate to="/" replace />;
    }
  }

  return <>{children}</>;
}
