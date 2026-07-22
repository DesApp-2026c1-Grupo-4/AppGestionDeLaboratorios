import { useState, useCallback, type ReactNode } from "react";
import { Alert, Snackbar } from "@mui/material";
import { SnackbarContext } from "../hooks/useSnackbar";

interface SnackbarState {
  open: boolean;
  message: string;
  severity: "success" | "error" | "warning";
}

export function SnackbarProvider({ children }: { children: ReactNode }) {
  const [snackbar, setSnackbar] = useState<SnackbarState>({
    open: false,
    message: "",
    severity: "success",
  });

  const mostrarSnackbar = useCallback(
    (message: string, severity: "success" | "error" | "warning") => {
      setSnackbar({ open: true, message, severity });
    },
    []
  );

  return (
    <SnackbarContext.Provider value={{ mostrarSnackbar }}>
      {children}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
      >
        <Alert
          severity={snackbar.severity}
          onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
          sx={{ width: "100%" }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </SnackbarContext.Provider>
  );
}
