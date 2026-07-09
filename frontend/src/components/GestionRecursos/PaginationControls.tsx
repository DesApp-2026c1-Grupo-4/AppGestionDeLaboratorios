import { TablePagination } from "@mui/material";

interface PaginationControlsProps {
  count: number;
  page: number;
  rowsPerPage: number;
  onPageChange: (page: number) => void;
  onRowsPerPageChange: (rowsPerPage: number) => void;
  label?: string;
}

export function PaginationControls({ count, page, rowsPerPage, onPageChange, onRowsPerPageChange, label = "Filas por página" }: PaginationControlsProps) {
  return (
    <TablePagination
      component="div"
      count={count}
      page={Math.max(0, page - 1)}
      onPageChange={(_, newPage) => onPageChange(newPage + 1)}
      rowsPerPage={rowsPerPage}
      onRowsPerPageChange={(e) => {
        onRowsPerPageChange(parseInt((e.target as HTMLInputElement).value, 10));
        onPageChange(1);
      }}
      rowsPerPageOptions={[5, 10, 25, 50]}
      labelRowsPerPage={label}
      labelDisplayedRows={({ from, to, count }) => `${from}–${to} de ${count !== -1 ? count : `más de ${to}`}`}
      sx={{
        width: "100%",
        "& .MuiTablePagination-toolbar": {
          flexWrap: "wrap",
          justifyContent: "center",
          gap: 1.5,
          px: 2,
          py: 1.5,
          minHeight: "auto",
        },
        "& .MuiTablePagination-spacer": {
          display: "none",
        },
        "& .MuiTablePagination-selectLabel": {
          margin: 0,
          fontWeight: 600,
          fontSize: "0.8125rem",
          color: "grey.700",
        },
        "& .MuiTablePagination-displayedRows": {
          margin: 0,
          fontWeight: 600,
          fontSize: "0.8125rem",
          color: "grey.700",
        },
        "& .MuiTablePagination-actions": {
          marginLeft: 0,
          "& .MuiIconButton-root": {
            color: "primary.main",
          },
        },
        "& .MuiInputBase-root": {
          fontSize: "0.8125rem",
          fontWeight: 600,
          color: "grey.700",
          "&:before, &:after": {
            display: "none",
          },
        },
        "& .MuiSelect-select": {
          py: 0.5,
        },
      }}
    />
  );
}