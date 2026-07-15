import { createTheme } from "@mui/material/styles";

declare module "@mui/material/styles" {
  interface Palette {
    equipos: Palette["primary"];
    materiales: Palette["primary"];
    reactivos: Palette["primary"];
  }
  interface PaletteOptions {
    equipos?: PaletteOptions["primary"];
    materiales?: PaletteOptions["primary"];
    reactivos?: PaletteOptions["primary"];
  }
}

export const theme = createTheme({
  palette: {
    primary: {
      main: "#1976d2",
      light: "#42a5f5",
      dark: "#1565c0",
      contrastText: "#fff",
    },
    secondary: {
      main: "#6a1b9a",
      light: "#9c27b0",
      dark: "#4a148c",
      contrastText: "#fff",
    },
    success: {
      main: "#2e7d32",
      light: "#4caf50",
      dark: "#1b5e20",
    },
    warning: {
      main: "#ed6c02",
      light: "#ff9800",
      dark: "#e65100",
    },
    error: {
      main: "#d32f2f",
      light: "#ef5350",
      dark: "#c62828",
    },
    info: {
      main: "#0288d1",
      light: "#03a9f4",
      dark: "#01579b",
    },
    background: {
      default: "#f4f6f8",
      paper: "#ffffff",
    },
    equipos: {
      main: "#5c8bc9",
      light: "#a3c4e6",
      dark: "#3d6ba8",
      contrastText: "#fff",
    },
    materiales: {
      main: "#6abf6a",
      light: "#b8e6b8",
      dark: "#4a9f4a",
      contrastText: "#fff",
    },
    reactivos: {
      main: "#9b6abf",
      light: "#cda3e6",
      dark: "#7a4a9f",
      contrastText: "#fff",
    },
  },
  typography: {
    fontFamily: '"Inter", "Poppins", "Roboto", "Helvetica", "Arial", sans-serif',
    h4: {
      fontFamily: '"Poppins", "Inter", sans-serif',
      fontWeight: 700,
    },
  },
  components: {
    MuiTableHead: {
      styleOverrides: {
        root: {
          "& .MuiTableRow-head": {
            backgroundColor: "primary.main",
            "& .MuiTableCell-root": {
              color: "primary.contrastText",
              fontWeight: 700,
            },
          },
        },
      },
    },
    MuiTableRow: {
      styleOverrides: {
        root: {
          "&:nth-of-type(even)": {
            backgroundColor: "background.paper",
          },
          "&:nth-of-type(odd)": {
            backgroundColor: "grey.100",
          },
          "&:hover": {
            backgroundColor: "grey.200",
          },
        },
      },
    },
    MuiDialog: {
      defaultProps: {
        disableRestoreFocus: true,
      },
    },
    MuiPaper: {
      defaultProps: {
        sx: {
          backgroundColor: "background.paper",
        },
      },
    },
  },
});