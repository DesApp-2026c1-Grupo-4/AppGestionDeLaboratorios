import type { ReactNode } from "react";
import { Box, Paper, Typography } from "@mui/material";
import { EmailOutlined, PersonOutlined } from "@mui/icons-material";
import type { PedidoResponse } from "../services/api";

interface InfoFieldProps {
  icon: ReactNode;
  label: string;
  value: string | number | null | undefined;
}

function InfoField({ icon, label, value }: InfoFieldProps) {
  return (
    <Box sx={{ display: "flex", gap: 1.5 }}>
      <Box sx={{ color: "text.secondary", mt: 0.25, flexShrink: 0 }}>{icon}</Box>
      <Box>
        <Typography variant="caption" color="text.secondary" sx={{ display: "block", fontWeight: 600 }}>
          {label}
        </Typography>
        <Typography variant="body2" sx={{ fontWeight: 500 }}>
          {value !== "" && value !== undefined && value !== null ? value : "—"}
        </Typography>
      </Box>
    </Box>
  );
}

interface InformacionProfesorCardProps {
  pedido: PedidoResponse;
}

export function InformacionProfesorCard({ pedido }: InformacionProfesorCardProps) {
  const { docente, docenteEmail } = pedido;

  return (
    <Paper variant="outlined" sx={{ borderRadius: 2, overflow: "hidden", borderColor: 'grey.300' }}>
      <Box
        sx={{
          px: 3,
          py: 2,
          bgcolor: "white",
          color: "primary.main",
          display: "flex",
          alignItems: "center",
          gap: 1,
          borderBottom: "1px solid",
          borderColor: "grey.300",
        }}
      >
        <PersonOutlined fontSize="small" />
        <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
          Información del profesor a cargo
        </Typography>
      </Box>

      <Box sx={{ p: 3 }}>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
            gap: 3,
          }}
        >
          <InfoField
            icon={<PersonOutlined fontSize="small" />}
            label="Nombre completo"
            value={docente.nombre}
          />
          <InfoField
            icon={<EmailOutlined fontSize="small" />}
            label="Email de contacto"
            value={docenteEmail}
          />
        </Box>
      </Box>
    </Paper>
  );
}
