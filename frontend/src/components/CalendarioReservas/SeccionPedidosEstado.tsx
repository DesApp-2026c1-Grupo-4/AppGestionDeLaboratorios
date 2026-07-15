import type { ReactNode } from "react";
import { Box, Chip, Collapse, Stack, Typography } from "@mui/material";

interface SeccionPedidosEstadoProps<T> {
  title: string;
  dotColor: string;
  items: T[];
  emptyText: string;
  renderItem: (item: T) => ReactNode;
  expanded: boolean;
  onToggle: () => void;
}

export function SeccionPedidosEstado<T>({
  title,
  dotColor,
  items,
  emptyText,
  renderItem,
  expanded,
  onToggle,
}: SeccionPedidosEstadoProps<T>) {
  return (
    <Box>
      <Box
        onClick={onToggle}
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1,
          cursor: "pointer",
          userSelect: "none",
          "&:hover": { opacity: 0.8 },
        }}
      >
        <Box sx={{ width: 8, height: 8, bgcolor: dotColor, borderRadius: "50%", flexShrink: 0 }} />
        <Typography variant="caption" sx={{ fontWeight: 700, color: "text.secondary", flex: 1 }}>
          {title}
        </Typography>
        {items.length > 0 && (
          <Chip
            label={items.length}
            size="small"
            variant="outlined"
            sx={{
              fontWeight: 700,
              fontSize: "0.7rem",
              minWidth: 22,
              height: 22,
              borderColor: dotColor,
              color: dotColor,
            }}
          />
        )}
      </Box>

      <Collapse in={expanded}>
        <Stack spacing={1} sx={{ mt: 1.5 }}>
          {items.length > 0 ? (
            items.map(renderItem)
          ) : (
            <Typography variant="caption" sx={{ color: "text.secondary", px: 1 }}>
              {emptyText}
            </Typography>
          )}
        </Stack>
      </Collapse>
    </Box>
  );
}
