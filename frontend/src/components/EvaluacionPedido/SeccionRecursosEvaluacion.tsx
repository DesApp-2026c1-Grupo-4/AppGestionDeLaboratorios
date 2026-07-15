import { RecursosEditables } from "./RecursosEditables";
import type { RecursoItem, VerificacionEquipo, VerificacionMaterial, VerificacionReactivo, RecursosAgrupados } from "../../types";
import type { Recurso } from "../../services/api";

interface SeccionRecursosEvaluacionProps {
  equiposIniciales: RecursoItem[];
  materialesIniciales: RecursoItem[];
  reactivosIniciales: RecursoItem[];
  verificacion: {
    equipos: VerificacionEquipo[];
    materiales: VerificacionMaterial[];
    reactivos: VerificacionReactivo[];
  };
  stockPorRecurso: Record<string, number>;
  recursosAgrupados: RecursosAgrupados | null;
  equiposDisponiblesEdificio: Recurso[];
  editable?: boolean;
  onGuardarCantidad: (section: "equipos" | "materiales" | "reactivos", itemId: string, cantidad: number) => Promise<{ éxito: boolean; mensaje: string }>;
  onEliminarRecurso: (section: "equipos" | "materiales" | "reactivos", itemId: string) => Promise<{ éxito: boolean; mensaje: string }>;
  onAgregarRecurso: (section: "equipos" | "materiales" | "reactivos", recursoId: number, cantidad: number) => Promise<{ éxito: boolean; mensaje: string }>;
  onRecursosChange: (equipos: RecursoItem[], materiales: RecursoItem[], reactivos: RecursoItem[]) => void;
  onActualizarCantidadOriginal: (section: "equipos" | "materiales" | "reactivos", itemId: string, cantidad: number) => void;
  onHayCambiosSinGuardar: (hayCambios: boolean) => void;
  onMostrarSnackbar: (mensaje: string, tipo: "success" | "error") => void;
}

export function SeccionRecursosEvaluacion({
  equiposIniciales,
  materialesIniciales,
  reactivosIniciales,
  verificacion,
  stockPorRecurso,
  recursosAgrupados,
  equiposDisponiblesEdificio,
  editable = true,
  onGuardarCantidad,
  onEliminarRecurso,
  onAgregarRecurso,
  onRecursosChange,
  onActualizarCantidadOriginal,
  onHayCambiosSinGuardar,
  onMostrarSnackbar,
}: SeccionRecursosEvaluacionProps) {
  return (
    <RecursosEditables
      equiposIniciales={equiposIniciales}
      materialesIniciales={materialesIniciales}
      reactivosIniciales={reactivosIniciales}
      verificacion={verificacion}
      stockPorRecurso={stockPorRecurso}
      recursosAgrupados={recursosAgrupados}
      equiposDisponiblesEdificio={equiposDisponiblesEdificio}
      editable={editable}
      onGuardarCantidad={onGuardarCantidad}
      onEliminarRecurso={onEliminarRecurso}
      onAgregarRecurso={onAgregarRecurso}
      onRecursosChange={onRecursosChange}
      onActualizarCantidadOriginal={onActualizarCantidadOriginal}
      onHayCambiosSinGuardar={onHayCambiosSinGuardar}
      onMostrarSnackbar={onMostrarSnackbar}
    />
  );
}
