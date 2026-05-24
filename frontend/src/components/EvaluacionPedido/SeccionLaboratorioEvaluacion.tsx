import { SelectorLaboratorio } from "./SelectorLaboratorio";

interface Laboratorio {
  id: number;
  nombre: string;
  capacidad: number;
}

interface SeccionLaboratorioEvaluacionProps {
  laboratorios: Laboratorio[];
  laboratoriosFiltrados: Laboratorio[];
  laboratorioInicial: string;
  capacidadRequerida: number;
  editable?: boolean;
  mensajeGuardado?: string;
  onGuardarLaboratorio: (laboratorio: string) => Promise<void> | void;
  onHayCambiosSinGuardar: (hayCambios: boolean) => void;
}

export function SeccionLaboratorioEvaluacion({
  laboratorios,
  laboratoriosFiltrados,
  laboratorioInicial,
  capacidadRequerida,
  editable = true,
  mensajeGuardado,
  onGuardarLaboratorio,
  onHayCambiosSinGuardar,
}: SeccionLaboratorioEvaluacionProps) {
  return (
    <SelectorLaboratorio
      laboratorios={laboratorios}
      laboratoriosFiltrados={laboratoriosFiltrados}
      laboratorioInicial={laboratorioInicial}
      capacidadRequerida={capacidadRequerida}
      editable={editable}
      mensajeGuardado={mensajeGuardado}
      onGuardarLaboratorio={onGuardarLaboratorio}
      onHayCambiosSinGuardar={onHayCambiosSinGuardar}
    />
  );
}
