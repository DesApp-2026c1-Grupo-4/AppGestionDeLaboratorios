import { Box, Button, Typography, useTheme } from "@mui/material";
import { ArrowBackOutlined, RefreshOutlined, HomeOutlined, InfoOutlined, ErrorOutlined, WarningAmberOutlined } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import { getCurrentUser, getRoleHome } from "../utils/auth";
import type { ReactNode } from "react";

export type ErrorType = "unauthorized" | "not-found" | "forbidden" | "date-restriction" | "server-error" | "validation" | "generic";

interface ErrorDisplayProps {
  type?: ErrorType;
  title?: string;
  message: string;
  onRetry?: () => void;
  onGoBack?: () => void;
  onGoHome?: () => void;
  showRetry?: boolean;
  showGoBack?: boolean;
  showGoHome?: boolean;
  children?: ReactNode;
  fullScreen?: boolean;
  compact?: boolean;
}

const errorConfig: Record<ErrorType, { icon: ReactNode; color: "error" | "warning" | "info" | "success"; severity: "error" | "warning" | "info" | "success" }> = {
  unauthorized: { icon: <ErrorOutlined />, color: "error", severity: "error" },
  "not-found": { icon: <InfoOutlined />, color: "info", severity: "info" },
  forbidden: { icon: <WarningAmberOutlined />, color: "warning", severity: "warning" },
  "date-restriction": { icon: <WarningAmberOutlined />, color: "warning", severity: "warning" },
  "server-error": { icon: <ErrorOutlined />, color: "error", severity: "error" },
  validation: { icon: <WarningAmberOutlined />, color: "warning", severity: "warning" },
  generic: { icon: <ErrorOutlined />, color: "error", severity: "error" },
};

const defaultMessages: Record<ErrorType, { title: string; message: string }> = {
  unauthorized: { title: "Acceso no autorizado", message: "No tienes permiso para acceder a este recurso." },
  "not-found": { title: "No encontrado", message: "El recurso solicitado no existe." },
  forbidden: { title: "Acceso denegado", message: "No tienes los permisos necesarios para realizar esta acción." },
  "date-restriction": { title: "Fecha no disponible", message: "Solo puedes acceder a pedidos de la fecha actual." },
  "server-error": { title: "Error del servidor", message: "Ocurrió un error inesperado. Intenta nuevamente más tarde." },
  validation: { title: "Error de validación", message: "Por favor revisa los datos ingresados." },
  generic: { title: "Error", message: "Ha ocurrido un error inesperado." },
};

export function ErrorDisplay({
  type = "generic",
  title,
  message,
  onRetry,
  onGoBack,
  onGoHome,
  showRetry = true,
  showGoBack = true,
  showGoHome = false,
  children,
  fullScreen = false,
  compact = false,
}: ErrorDisplayProps) {
  const theme = useTheme();
  const navigate = useNavigate();
  const config = errorConfig[type];
  const defaults = defaultMessages[type];

  const displayTitle = title || defaults.title;
  const displayMessage = message || defaults.message;

  const handleGoBack = () => {
    if (onGoBack) onGoBack();
    else navigate(-1);
  };

  const handleGoHome = () => {
    if (onGoHome) onGoHome();
    else {
      const user = getCurrentUser();
      navigate(user ? getRoleHome() : "/login");
    }
  };

  const containerSx = {
    display: "flex",
    flexDirection: "column" as const,
    alignItems: "center" as const,
    justifyContent: fullScreen ? ("center" as const) : ("flex-start" as const),
    textAlign: "center" as const,
    px: { xs: 2, sm: 3 },
    py: fullScreen ? 5 : 3,
    minHeight: fullScreen ? "60vh" : "auto",
    maxWidth: { xs: "92%", sm: compact ? 420 : 520 },
    mx: "auto",
    my: fullScreen ? 0 : 3,
    borderRadius: 2,
    bgcolor: "background.paper",
    boxShadow: 1,
    border: `1px solid ${theme.palette.divider}`,
    gap: compact ? 1.5 : 2,
  };

  const iconSx = {
    fontSize: compact ? 48 : 64,
    color: `${config.color}.main`,
    mb: 0.5,
    opacity: 0.85,
  };

  const titleSx = {
    fontWeight: 700,
    color: `${config.color}.main`,
    fontSize: compact ? "h6" : "h5",
    lineHeight: 1.3,
    mb: 0.5,
  };

  const messageSx = {
    color: "text.secondary",
    fontSize: compact ? "body2" : "body1",
    lineHeight: 1.5,
    maxWidth: "100%",
  };

  const actionSx = {
    display: "flex",
    flexDirection: { xs: "column", sm: "row" },
    flexWrap: "wrap",
    gap: 1.5,
    justifyContent: "center",
    mt: 1,
    width: "100%",
  };

  const buttonBaseSx = {
    textTransform: "none" as const,
    fontWeight: 600,
    borderRadius: 1.5,
    px: { xs: 3, sm: 2.5 },
    py: { xs: 1.2, sm: 1 },
    fontSize: { xs: "0.9rem", sm: "0.9rem" },
    width: { xs: "100%", sm: "auto" },
    minWidth: { xs: "auto", sm: 120 },
    transition: "all 0.2s ease",
  };

  return (
    <Box sx={containerSx} role="alert">
      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
        {config.icon && <Box sx={iconSx}>{config.icon}</Box>}
      </Box>

      <Box sx={{ width: "100%" }}>
        <Typography variant="h5" sx={titleSx} gutterBottom>
          {displayTitle}
        </Typography>
        <Typography variant="body1" sx={messageSx}>
          {displayMessage}
        </Typography>
        {children}
      </Box>

      {((showRetry && onRetry) || showGoBack || showGoHome) && (
        <Box sx={actionSx}>
          {showGoHome && (
            <Button
              variant="outlined"
              startIcon={<HomeOutlined />}
              onClick={handleGoHome}
              sx={{
                ...buttonBaseSx,
                borderColor: "grey.400",
                color: "text.primary",
                "&:hover": { borderColor: "grey.600", bgcolor: "grey.50" },
              }}
            >
              Ir al inicio
            </Button>
          )}

          {showGoBack && (
            <Button
              variant="outlined"
              startIcon={<ArrowBackOutlined />}
              onClick={handleGoBack}
              sx={{
                ...buttonBaseSx,
                borderColor: `${config.color}.main`,
                color: `${config.color}.main`,
                "&:hover": { borderColor: `${config.color}.dark`, bgcolor: `${config.color}50` },
              }}
            >
              {onGoBack ? "Volver" : "Atrás"}
            </Button>
          )}

          {showRetry && onRetry && (
            <Button
              variant="contained"
              startIcon={<RefreshOutlined />}
              onClick={onRetry}
              sx={{
                ...buttonBaseSx,
                backgroundColor: `${config.color}.main`,
                color: `${config.color}.contrastText`,
                "&:hover": { backgroundColor: `${config.color}.dark` },
                boxShadow: `0 4px 14px 0 ${config.color}40`,
              }}
            >
              Reintentar
            </Button>
          )}
        </Box>
      )}
    </Box>
  );
}

export function UnauthorizedError({ onGoBack, onGoHome, fullScreen = false }: {
  onGoBack?: () => void;
  onGoHome?: () => void;
  fullScreen?: boolean;
}) {
  return (
    <ErrorDisplay
      type="unauthorized"
      message="No tienes permiso para ver este pedido. Solo puedes acceder a tus propios pedidos."
      onGoBack={onGoBack}
      onGoHome={onGoHome}
      fullScreen={fullScreen}
      showRetry={false}
    />
  );
}

export function DateRestrictionError({ onGoBack, onGoHome, fullScreen = false }: {
  onGoBack?: () => void;
  onGoHome?: () => void;
  fullScreen?: boolean;
}) {
  return (
    <ErrorDisplay
      type="date-restriction"
      message="Solo puedes acceder a pedidos de la fecha actual. Los pedidos de otras fechas no están disponibles para tu rol."
      onGoBack={onGoBack}
      onGoHome={onGoHome}
      fullScreen={fullScreen}
      showRetry={false}
    />
  );
}

export function NotFoundError({ onGoBack, onGoHome, fullScreen = false, resource = "pedido" }: {
  onGoBack?: () => void;
  onGoHome?: () => void;
  fullScreen?: boolean;
  resource?: string;
}) {
  return (
    <ErrorDisplay
      type="not-found"
      title={`${resource.charAt(0).toUpperCase() + resource.slice(1)} no encontrado`}
      message={`El ${resource} solicitado no existe o ha sido eliminado.`}
      onGoBack={onGoBack}
      onGoHome={onGoHome}
      fullScreen={fullScreen}
      showRetry={false}
    />
  );
}

export function ServerError({ onRetry, onGoBack, onGoHome, fullScreen = false, message, showRetry = true }: {
  onRetry?: () => void;
  onGoBack?: () => void;
  onGoHome?: () => void;
  fullScreen?: boolean;
  message?: string;
  showRetry?: boolean;
}) {
  return (
    <ErrorDisplay
      type="server-error"
      message={message || "Ocurrió un error al cargar los datos. Por favor intenta nuevamente."}
      onRetry={onRetry}
      onGoBack={onGoBack}
      onGoHome={onGoHome}
      fullScreen={fullScreen}
      showRetry={showRetry}
    />
  );
}

export function FormError({ message, onGoBack, fullScreen = false }: {
  message: string;
  onGoBack?: () => void;
  fullScreen?: boolean;
}) {
  return (
    <ErrorDisplay
      type="validation"
      title="No se pudo guardar"
      message={message}
      onGoBack={onGoBack}
      fullScreen={fullScreen}
      showRetry={false}
      showGoHome={false}
    />
  );
}