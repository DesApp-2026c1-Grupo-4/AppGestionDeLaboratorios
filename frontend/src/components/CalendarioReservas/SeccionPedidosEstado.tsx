import type { ReactNode } from "react";
import { Box, Stack, Typography } from "@mui/material";

interface SeccionPedidosEstadoProps<T> {
  title: string;
  dotColor: string;
  items: T[];
  emptyText: string;
  renderItem: (item: T) => ReactNode;
}

export function SeccionPedidosEstado<T>({
  title,
  dotColor,
  items,
  emptyText,
  renderItem,
}: SeccionPedidosEstadoProps<T>) {
  return (
    <Box>
      <Typography
        variant="caption"
        sx={{
          fontWeight: 700,
          color: "text.secondary",
          display: "flex",
          alignItems: "center",
          gap: 0.5,
        }}
      >
        <Box sx={{ width: 6, height: 6, bgcolor: dotColor, borderRadius: "50%" }} />
        {title}
      </Typography>
      <Stack spacing={1} sx={{ mt: 1 }}>
        {items.length > 0 ? items.map(renderItem) : (
          <Typography variant="caption" sx={{ color: "text.secondary" }}>
            {emptyText}
          </Typography>
        )}
      </Stack>
    </Box>
  );
}
