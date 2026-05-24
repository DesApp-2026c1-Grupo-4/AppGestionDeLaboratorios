import { RecursosEditables } from "./RecursosEditables";
import type { RecursoItem, VerificacionEquipo, VerificacionMaterial, VerificacionReactivo } from "../../types";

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
  editable?: boolean;
  onGuardarCantidad: (section: "equipos" | "materiales" | "reactivos", itemId: string, cantidad: number) => Promise<{ éxito: boolean; mensaje: string }>;
  onEliminarRecurso: (section: "equipos" | "materiales" | "reactivos", itemId: string) => Promise<{ éxito: boolean; mensaje: string }>;
  onRecursosChange: (equipos: RecursoItem[], materiales: RecursoItem[], reactivos: RecursoItem[]) => void;
  onActualizarCantidadOriginal: (section: "equipos" | "materiales" | "reactivos", itemId: string, cantidad: number) => void;
  onHayCambiosSinGuardar: (hayCambios: boolean) => void;
}

export function SeccionRecursosEvaluacion({
  equiposIniciales,
  materialesIniciales,
  reactivosIniciales,
  verificacion,
  stockPorRecurso,
  editable = true,
  onGuardarCantidad,
  onEliminarRecurso,
  onRecursosChange,
  onActualizarCantidadOriginal,
  onHayCambiosSinGuardar,
}: SeccionRecursosEvaluacionProps) {
  return (
    <RecursosEditables
      equiposIniciales={equiposIniciales}
      materialesIniciales={materialesIniciales}
      reactivosIniciales={reactivosIniciales}
      verificacion={verificacion}
      stockPorRecurso={stockPorRecurso}
      editable={editable}
      onGuardarCantidad={onGuardarCantidad}
      onEliminarRecurso={onEliminarRecurso}
      onRecursosChange={onRecursosChange}
      onActualizarCantidadOriginal={onActualizarCantidadOriginal}
      onHayCambiosSinGuardar={onHayCambiosSinGuardar}
    />
  );
}
