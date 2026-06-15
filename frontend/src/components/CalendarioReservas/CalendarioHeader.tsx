import {
  ApartmentRounded,
  ArrowBack,
  ChevronLeft,
  ChevronRight,
} from "@mui/icons-material";
import { Box, IconButton, Paper, Stack, Tooltip, Typography } from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";

interface CalendarioHeaderProps {
  currentMonthName: string;
  onPreviousWeek: () => void;
  onNextWeek: () => void;
  selectedDate: Date | null;
  onSelectDate: (date: Date | null) => void;
  onBack?: () => void;
}

export function CalendarioHeader({
  currentMonthName,
  onPreviousWeek,
  onNextWeek,
  selectedDate,
  onSelectDate,
  onBack,
}: CalendarioHeaderProps) {
  return (
    <Paper elevation={0} sx={{ borderBottom: (theme) => `1px solid ${theme.palette.divider}`, p: 2 }}>
      <Stack direction={{ xs: "column", lg: "row" }} spacing={2} sx={{ justifyContent: "space-between", alignItems: { xs: "stretch", lg: "center" } }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          {onBack && (
            <IconButton size="small" onClick={onBack} sx={{ mr: 0.5 }}>
              <ArrowBack />
            </IconButton>
          )}
          <Box sx={{ bgcolor: "primary.main", p: 1, borderRadius: 1, color: "white" }}>
            <ApartmentRounded />
          </Box>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              Calendario de pedidos
            </Typography>
            <Typography variant="caption" sx={{ color: "text.secondary" }}>
              {currentMonthName}
            </Typography>
          </Box>
        </Box>

        <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ alignItems: { xs: "stretch", sm: "center" } }}>
          <DatePicker
            label="Fecha"
            value={selectedDate}
            onChange={onSelectDate}
            format="dd/MM/yyyy"
            shouldDisableDate={(date) => date.getDay() === 0}
            slotProps={{ textField: { size: "small", sx: { minWidth: 180 } } }}
          />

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
        </Stack>
      </Stack>
    </Paper>
  );
}
