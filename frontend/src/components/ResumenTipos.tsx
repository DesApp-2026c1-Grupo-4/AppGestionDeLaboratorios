import { Chip, Paper, Stack, Typography } from "@mui/material";
import type { ChipProps } from "@mui/material";

interface TipoEntry {
  label: string;
  color: ChipProps["color"];
}

interface ResumenTiposProps {
  title?: string;
  data: Record<string, number>;
  config: Record<string, TipoEntry>;
  order: string[];
  unidad?: string;
}

export function ResumenTipos({ title, data, config, order, unidad }: ResumenTiposProps) {
  return (
    <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, mb: 3, borderColor: 'grey.300' }}>
      <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1, color: 'primary.main' }}>
        {title ?? "Resumen por tipo"}
      </Typography>
      <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap" }} useFlexGap>
        {order.map((tipo) => {
          const cfg = config[tipo];
          if (!cfg) return null;
          return (
            <Chip
              key={tipo}
              label={unidad ? `${cfg.label}: ${data[tipo] ?? 0} ${unidad}` : `${cfg.label}: ${data[tipo] ?? 0}`}
              color={cfg.color}
              variant="outlined"
              sx={{ fontWeight: 700, borderRadius: 1.5, borderColor: 'grey.300' }}
            />
          );
        })}
      </Stack>
    </Paper>
  );
}
