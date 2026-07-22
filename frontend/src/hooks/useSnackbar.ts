import { createContext, useContext } from "react";

interface SnackbarContextType {
  mostrarSnackbar: (message: string, severity: "success" | "error" | "warning") => void;
}

export const SnackbarContext = createContext<SnackbarContextType>({
  mostrarSnackbar: () => {},
});

export function useSnackbar() {
  return useContext(SnackbarContext);
}
