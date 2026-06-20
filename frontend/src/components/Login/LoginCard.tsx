import { Paper, Box, Typography } from "@mui/material";

export function LoginCard() {
  return (
    <Paper
      elevation={0}
      sx={{
        borderRadius: 4,
        p: { xs: 3, sm: 4 },
        backgroundColor: "rgba(255,255,255,0.92)",
        backdropFilter: "blur(10px)",
        boxShadow: "0 10px 40px rgba(0,0,0,0.08)",
      }}
    >
      <Box
        sx={{ display: "flex", flexDirection: "column", gap: 3 }}
      >
        <Typography variant="h6" sx={{ fontWeight: 600, textAlign: "center" }}>
          Iniciar sesión
        </Typography>
      </Box>
    </Paper>
  );
}
