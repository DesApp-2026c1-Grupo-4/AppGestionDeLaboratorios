import { Box, Typography } from "@mui/material";
import ScienceIcon from "@mui/icons-material/Science";

export function LoginHeader() {
  return (
    <Box sx={{ textAlign: "center", mb: 2.5 }}>
      <ScienceIcon
        sx={{
          fontSize: 40,
          color: "primary.main",
          mb: 0.5,
        }}
      />
      <Typography
        variant="h4"
        sx={{
          color: "primary.main",
          fontWeight: 700,
          letterSpacing: "-0.5px",
          lineHeight: 1.2,
        }}
      >
        GestionLab
      </Typography>
      <Typography
        variant="body1"
        sx={{
          color: "#4B5563",
          mt: 0.25,
        }}
      >
        Gestión de Laboratorios de Docencia
      </Typography>
    </Box>
  );
}
