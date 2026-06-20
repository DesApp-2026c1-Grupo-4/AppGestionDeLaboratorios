import { Box, Typography } from "@mui/material";
import BiotechIcon from "@mui/icons-material/Biotech";

export function LoginFooter() {
  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 1,
        mt: 3.5,
      }}
    >
      <BiotechIcon sx={{ color: "primary.main", fontSize: 20 }} />
      <Typography
        variant="body2"
        sx={{
          color: "text.secondary",
          textAlign: "center",
        }}
      >
        Organizamos recursos, potenciamos la ciencia y la enseñanza
      </Typography>
    </Box>
  );
}
