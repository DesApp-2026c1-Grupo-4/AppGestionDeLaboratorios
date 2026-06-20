import { useState } from "react";
import { Paper, TextField, Box, Typography, InputAdornment } from "@mui/material";
import PersonIcon from "@mui/icons-material/Person";

export function LoginCard() {
  const [email, setEmail] = useState("");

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
        <TextField
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          fullWidth
          required
          autoFocus
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <PersonIcon color="action" />
                </InputAdornment>
              ),
            },
          }}
        />
      </Box>
    </Paper>
  );
}
