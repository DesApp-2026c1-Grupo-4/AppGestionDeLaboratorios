import { Box, IconButton, MenuItem, Paper, Select, Typography } from "@mui/material";
import { ChevronLeft, ChevronRight } from "@mui/icons-material";

interface PaginationControlsProps {
  count: number;
  page: number;
  rowsPerPage: number;
  onPageChange: (page: number) => void;
  onRowsPerPageChange: (rowsPerPage: number) => void;
  label?: string;
}

export function PaginationControls({ count, page, rowsPerPage, onPageChange, onRowsPerPageChange, label = "Filas por página" }: PaginationControlsProps) {
  const totalPages = Math.max(1, Math.ceil(count / rowsPerPage));
  const from = count === 0 ? 0 : (page - 1) * rowsPerPage + 1;
  const to = Math.min(page * rowsPerPage, count);

  return (
    <Paper variant="outlined" sx={{ mt: 2, borderRadius: 2, p: 1.5 }}>
      <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 1 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <Select
            size="small"
            value={rowsPerPage}
            onChange={(e) => {
              onRowsPerPageChange(Number(e.target.value));
              onPageChange(1);
            }}
            sx={{
              minWidth: 70,
              fontWeight: 600,
              fontSize: "0.8125rem",
              "& .MuiSelect-select": { py: 0.5 },
            }}
          >
            {[5, 10, 25, 50].map((n) => (
              <MenuItem key={n} value={n}>
                {n}
              </MenuItem>
            ))}
          </Select>
          <Typography sx={{ fontWeight: 600, fontSize: "0.8125rem", color: "grey.700" }}>
            {label}
          </Typography>
        </Box>

        <Typography sx={{ fontWeight: 600, fontSize: "0.8125rem", color: "grey.700" }}>
          {count > 0 ? `${from}–${to} de ${count}` : "0 resultados"}
        </Typography>

        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
          <IconButton size="small" disabled={page <= 1} onClick={() => onPageChange(page - 1)} sx={{ color: "primary.main" }}>
            <ChevronLeft fontSize="small" />
          </IconButton>
          <Typography sx={{ mx: 1, fontWeight: 700, fontSize: "0.875rem" }}>
            {page} / {totalPages}
          </Typography>
          <IconButton size="small" disabled={page >= totalPages} onClick={() => onPageChange(page + 1)} sx={{ color: "primary.main" }}>
            <ChevronRight fontSize="small" />
          </IconButton>
        </Box>
      </Box>
    </Paper>
  );
}
