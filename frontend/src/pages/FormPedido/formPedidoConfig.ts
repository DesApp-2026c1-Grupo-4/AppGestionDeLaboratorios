import { type FormularioPedido, type RecursoItemForm } from "../../types";

type NuevoRecurso = {
  recursoId: number | null;
  nombre: string;
  cantidad: string;
};

type SeccionRecurso = "equipo" | "material" | "reactivo" | "actividad";

type NombreArrayRecurso = "equipos" | "materiales" | "reactivos";

type NombreBorradorRecurso = "equipoDraft" | "materialDraft" | "reactivoDraft";

type FormPedidoFormValues = FormularioPedido & {
  equipos: RecursoItemForm[];
  materiales: RecursoItemForm[];
  reactivos: RecursoItemForm[];
  equipoDraft: NuevoRecurso;
  materialDraft: NuevoRecurso;
  reactivoDraft: NuevoRecurso;
};

const FORM_DEFAULT_VALUES: FormPedidoFormValues = {
  fecha: "",
  actividad: "",
  laboratorioId: 0,
  jornada: "",
  cantidadAlumnos: "",
  docenteId: 0,
  comentarios: "",
  equipos: [],
  materiales: [],
  reactivos: [],
  equipoDraft: { recursoId: 0, nombre: "", cantidad: "" },
  materialDraft: { recursoId: 0, nombre: "", cantidad: "" },
  reactivoDraft: { recursoId: 0, nombre: "", cantidad: "" },
};

const SECCIONES_RECURSOS: { id: SeccionRecurso; titulo: string; obligatorio: boolean }[] = [
  { id: "equipo", titulo: "Equipos Necesarios", obligatorio: false },
  { id: "material", titulo: "Materiales", obligatorio: false },
  { id: "reactivo", titulo: "Reactivos", obligatorio: false },
];

const CAMPO_ARRAY_POR_SECCION: Record<SeccionRecurso, NombreArrayRecurso> = {
  equipo: "equipos",
  material: "materiales",
  reactivo: "reactivos",
};

const CAMPO_BORRADOR_POR_SECCION: Record<SeccionRecurso, NombreBorradorRecurso> = {
  equipo: "equipoDraft",
  material: "materialDraft",
  reactivo: "reactivoDraft",
};

export {
  CAMPO_ARRAY_POR_SECCION,
  CAMPO_BORRADOR_POR_SECCION,
  FORM_DEFAULT_VALUES,
  SECCIONES_RECURSOS,
};
export type {
  FormPedidoFormValues,
  NombreArrayRecurso,
  NombreBorradorRecurso,
  NuevoRecurso,
  SeccionRecurso,
};