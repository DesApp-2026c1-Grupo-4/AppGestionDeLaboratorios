import type { RefObject } from "react";
import { SortOutlined } from "@mui/icons-material";
import { SortDialog, type SortOption } from "./SortDialog";

export type SortField = "docente" | "fecha" | "laboratorio" | "creadoEn";
export type SortDirection = "asc" | "desc";

export interface SortConfig {
  field: SortField;
  direction: SortDirection;
}

const fieldLabels: Record<SortField, string> = {
  docente: "Docente",
  fecha: "Fecha",
  laboratorio: "Laboratorio",
  creadoEn: "Creación",
};

interface Props {
  open: boolean;
  onClose: () => void;
  field: SortField;
  direction: SortDirection;
  onChange: (field: SortField, direction: SortDirection) => void;
  onClear: () => void;
  lastActiveElementRef?: RefObject<HTMLElement | null>;
  hideDocenteOption?: boolean;
}

export function OrdenarPedidosDialog({
  open,
  onClose,
  field,
  direction,
  onChange,
  onClear,
  lastActiveElementRef,
  hideDocenteOption = false,
}: Props) {
  const options: SortOption[] = (Object.keys(fieldLabels) as SortField[])
    .filter((f) => !hideDocenteOption || f !== "docente")
    .map((f) => ({ field: f, label: fieldLabels[f] }));

  return (
    <SortDialog
      open={open}
      onClose={onClose}
      titulo="Ordenar pedidos"
      icono={<SortOutlined color="primary" aria-hidden="true" />}
      options={options}
      value={field}
      direction={direction}
      onChange={(f, d) => onChange(f as SortField, d as SortDirection)}
      onClear={onClear}
      lastActiveElementRef={lastActiveElementRef}
    />
  );
}
