import type { RefObject } from "react";
import { SortOutlined } from "@mui/icons-material";
import { SortDialog, type SortOption } from "../SortDialog";

export type UsuarioSortField = "nombre" | "apellido" | "rol" | "estado" | "creadoEn";
export type UsuarioSortDirection = "asc" | "desc";

export interface UsuarioSortConfig {
  field: UsuarioSortField;
  direction: UsuarioSortDirection;
}

const fieldLabels: Record<UsuarioSortField, string> = {
  nombre: "Nombre",
  apellido: "Apellido",
  rol: "Rol",
  estado: "Estado",
  creadoEn: "Creación",
};

interface Props {
  open: boolean;
  onClose: () => void;
  field: UsuarioSortField;
  direction: UsuarioSortDirection;
  onChange: (field: UsuarioSortField, direction: UsuarioSortDirection) => void;
  onClear: () => void;
  lastActiveElementRef?: RefObject<HTMLElement | null>;
}

export function OrdenarUsuariosDialog({
  open,
  onClose,
  field,
  direction,
  onChange,
  onClear,
  lastActiveElementRef,
}: Props) {
  const options: SortOption[] = (Object.keys(fieldLabels) as UsuarioSortField[]).map((f) => ({
    field: f,
    label: fieldLabels[f],
  }));

  return (
    <SortDialog
      open={open}
      onClose={onClose}
      titulo="Ordenar usuarios"
      icono={<SortOutlined color="primary" aria-hidden="true" />}
      options={options}
      value={field}
      direction={direction}
      onChange={(f, d) => onChange(f as UsuarioSortField, d as UsuarioSortDirection)}
      onClear={onClear}
      lastActiveElementRef={lastActiveElementRef}
    />
  );
}
