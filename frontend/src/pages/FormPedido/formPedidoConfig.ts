import { type FormularioPedido, type RecursoItem } from "../../types";

type NuevoRecurso = {
  nombre: string;
  cantidad: string;
};

type SeccionRecurso = "equipo" | "material" | "reactivo";

type NombreArrayRecurso = "equipos" | "materiales" | "reactivos";

type NombreBorradorRecurso = "equipoDraft" | "materialDraft" | "reactivoDraft";

type FormPedidoFormValues = FormularioPedido & {
  equipos: RecursoItem[];
  materiales: RecursoItem[];
  reactivos: RecursoItem[];
  equipoDraft: NuevoRecurso;
  materialDraft: NuevoRecurso;
  reactivoDraft: NuevoRecurso;
};

const FORM_DEFAULT_VALUES: FormPedidoFormValues = {
  fecha: "",
  actividad: "",
  laboratorio: "",
  jornada: "",
  cantidadAlumnos: "",
  nombreProfesor: "",
  comentarios: "",
  equipos: [],
  materiales: [],
  reactivos: [],
  equipoDraft: { nombre: "", cantidad: "" },
  materialDraft: { nombre: "", cantidad: "" },
  reactivoDraft: { nombre: "", cantidad: "" },
};

const SECCIONES_RECURSOS: { id: SeccionRecurso; titulo: string; obligatorio: boolean }[] = [
  { id: "equipo", titulo: "Equipos Necesarios", obligatorio: true },
  { id: "material", titulo: "Materiales", obligatorio: true },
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
