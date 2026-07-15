import { Box, Typography } from "@mui/material";
import ScienceIcon from "@mui/icons-material/ScienceOutlined";

export function LoginHeader() {
  return (
    <Box sx={{ textAlign: "center", mb: 4 }}>
      <ScienceIcon
        sx={{
          fontSize: 48,
          color: "primary.main",
          mb: 1,
        }}
      />
      <Typography
        variant="h4"
        sx={{
          color: "primary.main",
          fontWeight: 700,
          letterSpacing: "-0.5px",
        }}
      >
        GestionLab
      </Typography>
      <Typography
        variant="body1"
        sx={{
          color: "#4B5563",
          mt: 0.5,
        }}
      >
        Gestión de Laboratorios de Docencia
      </Typography>
    </Box>
  );
}
