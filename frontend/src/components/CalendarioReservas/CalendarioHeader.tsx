import {
  ApartmentRounded,
  ChevronLeft,
  ChevronRight,
} from "@mui/icons-material";
import { Box, IconButton, Paper, Stack, Tooltip, Typography } from "@mui/material";

interface CalendarioHeaderProps {
  currentMonthName: string;
  onPreviousWeek: () => void;
  onNextWeek: () => void;
}

export function CalendarioHeader({
  currentMonthName,
  onPreviousWeek,
  onNextWeek,
}: CalendarioHeaderProps) {
  return (
    <Paper elevation={0} sx={{ borderBottom: (theme) => `1px solid ${theme.palette.divider}`, p: 2 }}>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          <Box sx={{ bgcolor: "primary.main", p: 1, borderRadius: 1, color: "white" }}>
            <ApartmentRounded />
          </Box>
          <Typography variant="h6" sx={{ fontWeight: 700 }}>
            Calendario de pedidos
          </Typography>
        </Box>
        <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
          <Tooltip title="Semana anterior">
            <IconButton size="small" onClick={onPreviousWeek}>
              <ChevronLeft />
            </IconButton>
          </Tooltip>
          <Box sx={{ px: 2, textAlign: "center", minWidth: 120 }}>
            <Typography variant="caption" sx={{ color: "text.secondary" }}>
              Semana
            </Typography>
            <Typography variant="subtitle2" sx={{ fontWeight: 700, color: "primary.main" }}>
              {currentMonthName}
            </Typography>
          </Box>
          <Tooltip title="Semana siguiente">
            <IconButton size="small" onClick={onNextWeek}>
              <ChevronRight />
            </IconButton>
          </Tooltip>
        </Stack>
      </Box>
    </Paper>
  );
}
