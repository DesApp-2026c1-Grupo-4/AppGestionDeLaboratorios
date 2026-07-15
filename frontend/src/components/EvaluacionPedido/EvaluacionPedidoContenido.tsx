import { useMemo } from "react";
import { Container, Typography, type SelectChangeEvent } from "@mui/material";
import type { RefObject } from "react";
import type { RecursoItem, VerificacionDisponibilidad, PersonalMantenimiento, RecursosAgrupados } from "../../types";
import type { PedidoResponse, Recurso } from "../../services/api";
import { EncabezadoEvaluacionPedido } from "./EncabezadoEvaluacionPedido";
import { ModalRestriccionAccion } from "./ModalRestriccionAccion";
import { ModalErrorAprobacion } from "./ModalErrorAprobacion";
import { ModalConfirmacionAccion } from "./ModalConfirmacionAccion";
import { SeccionDisponibilidadPedido } from "./SeccionDisponibilidadPedido";
import { DetallePedidoEvaluacion } from "./DetallePedidoEvaluacion";
import { SeccionLaboratorioEvaluacion } from "./SeccionLaboratorioEvaluacion";
import { SeccionRecursosEvaluacion } from "./SeccionRecursosEvaluacion";
import { SeccionJustificacionEvaluacion } from "./SeccionJustificacionEvaluacion";
import { AccionesEvaluacionPedido } from "./AccionesEvaluacionPedido";

interface Laboratorio {
  id: number;
  nombre: string;
  capacidad: number;
}

interface EvaluacionPedidoContenidoProps {
  pedido: PedidoResponse;
  estadoLaboratorio: string;
  laboratorios: Laboratorio[];
  laboratoriosFiltrados: Laboratorio[];
  verificacion: VerificacionDisponibilidad;
  equiposEditados: RecursoItem[];
  materialesEditados: RecursoItem[];
  reactivosEditados: RecursoItem[];
  stockPorRecurso: Record<string, number>;
  justificacion: string;
  accionPendiente: "aprobado" | "rechazado" | null;
  mensajeGuardado: string;
  errorSinJustificacion: boolean;
  hayConflictosCriticos: boolean;
  puedeAprobar: boolean;
  hayCambiosSinGuardar: boolean;
  saving: boolean;
  dialogAbierto: boolean;
  modalRestriccionAbierto: boolean;
  modalValidacionAbierto: boolean;
  mensajeRestriccion: string;
  erroresValidacion: string[];
  lastActiveRef: RefObject<HTMLElement | null>;
  editable: boolean;
  onVolver: () => void;
  onAprobar: () => void;
  onRechazar: () => void;
  onGuardarLaboratorio: (laboratorio: string) => Promise<void> | void;
  onHayCambiosSinGuardarLaboratorio: (hayCambios: boolean) => void;
  onGuardarCantidad: (section: "equipos" | "materiales" | "reactivos", itemId: string, cantidad: number) => Promise<{ éxito: boolean; mensaje: string }>;
  onEliminarRecurso: (section: "equipos" | "materiales" | "reactivos", itemId: string) => Promise<{ éxito: boolean; mensaje: string }>;
  onAgregarRecurso: (section: "equipos" | "materiales" | "reactivos", recursoId: number, cantidad: number) => Promise<{ éxito: boolean; mensaje: string }>;
  recursosAgrupados: RecursosAgrupados | null;
  equiposDisponiblesEdificio: Recurso[];
  onRecursosChange: (equipos: RecursoItem[], materiales: RecursoItem[], reactivos: RecursoItem[]) => void;
  onActualizarCantidadOriginal: (section: "equipos" | "materiales" | "reactivos", itemId: string, cantidad: number) => void;
  onHayCambiosSinGuardarRecursos: (hayCambios: boolean) => void;
  onMostrarSnackbar: (mensaje: string, tipo: "success" | "error") => void;
  onJustificacionChange: (value: string) => void;
  onCerrarRestriccion: () => void;
  onCerrarValidacion: () => void;
  onCerrarDialogo: () => void;
  onConfirmarAccion: () => void;
  onPersonalMantenimientoChange: (event: SelectChangeEvent<number | "">) => void;
  personalMantenimientoList: PersonalMantenimiento[];
  personalMantenimientoSeleccionadoId: number | "";
  errorPersonalMantenimiento: string | null;
}

export function EvaluacionPedidoContenido({
  pedido,
  estadoLaboratorio,
  laboratorios,
  laboratoriosFiltrados,
  verificacion,
  equiposEditados,
  materialesEditados,
  reactivosEditados,
  stockPorRecurso,
  justificacion,
  accionPendiente,
  mensajeGuardado,
  errorSinJustificacion,
  hayConflictosCriticos,
  puedeAprobar,
  hayCambiosSinGuardar,
  saving,
  dialogAbierto,
  modalRestriccionAbierto,
  modalValidacionAbierto,
  mensajeRestriccion,
  erroresValidacion,
  lastActiveRef,
  editable,
  onVolver,
  onAprobar,
  onRechazar,
  onGuardarLaboratorio,
  onHayCambiosSinGuardarLaboratorio,
  onGuardarCantidad,
  onEliminarRecurso,
  onAgregarRecurso,
  recursosAgrupados,
  equiposDisponiblesEdificio,
  onRecursosChange,
  onActualizarCantidadOriginal,
  onHayCambiosSinGuardarRecursos,
  onMostrarSnackbar,
  onJustificacionChange,
  onCerrarRestriccion,
  onCerrarValidacion,
  onCerrarDialogo,
  onConfirmarAccion,
  onPersonalMantenimientoChange,
  personalMantenimientoList,
  personalMantenimientoSeleccionadoId,
  errorPersonalMantenimiento,
}: EvaluacionPedidoContenidoProps) {
  const recursosEditables = useMemo(
    () => ({ equiposEditados, materialesEditados, reactivosEditados, stockPorRecurso }),
    [equiposEditados, materialesEditados, reactivosEditados, stockPorRecurso]
  );

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <EncabezadoEvaluacionPedido pedidoId={pedido.id} estado={pedido.estado} onVolver={onVolver} />

      <DetallePedidoEvaluacion pedido={pedido} />

      <SeccionDisponibilidadPedido verificacion={verificacion} />

      <Typography
        variant="h6"
        sx={{
          fontWeight: 600,
          mb: 2,
          pl: 1.5,
          borderLeft: 3,
          borderColor: 'primary.main',
          color: 'text.primary',
        }}
      >
        Modificar Pedido
      </Typography>

      <SeccionLaboratorioEvaluacion
        laboratorios={laboratorios}
        laboratoriosFiltrados={laboratoriosFiltrados}
        laboratorioInicial={estadoLaboratorio}
        capacidadRequerida={pedido.cantidadAlumnos ?? 0}
        editable={editable}
        mensajeGuardado={mensajeGuardado}
        onGuardarLaboratorio={onGuardarLaboratorio}
        onHayCambiosSinGuardar={onHayCambiosSinGuardarLaboratorio}
      />

      <SeccionRecursosEvaluacion
        equiposIniciales={recursosEditables.equiposEditados}
        materialesIniciales={recursosEditables.materialesEditados}
        reactivosIniciales={recursosEditables.reactivosEditados}
        verificacion={verificacion}
        stockPorRecurso={recursosEditables.stockPorRecurso}
        editable={editable}
        onGuardarCantidad={onGuardarCantidad}
        onEliminarRecurso={onEliminarRecurso}
        onAgregarRecurso={onAgregarRecurso}
        recursosAgrupados={recursosAgrupados}
        equiposDisponiblesEdificio={equiposDisponiblesEdificio}
        onRecursosChange={onRecursosChange}
        onActualizarCantidadOriginal={onActualizarCantidadOriginal}
        onHayCambiosSinGuardar={onHayCambiosSinGuardarRecursos}
        onMostrarSnackbar={onMostrarSnackbar}
      />

      <SeccionJustificacionEvaluacion
        justificacionInicial={justificacion}
        onJustificacionChange={onJustificacionChange}
        accionPendiente={accionPendiente}
        editable={editable}
        errorSinJustificacion={errorSinJustificacion}
      />

      <AccionesEvaluacionPedido
        puedeAprobar={puedeAprobar}
        hayConflictosCriticos={hayConflictosCriticos}
        hayCambiosSinGuardar={hayCambiosSinGuardar}
        estadoPedido={pedido.estado}
        onAprobar={onAprobar}
        onRechazar={onRechazar}
        onVolver={onVolver}
      />

      <ModalRestriccionAccion
        open={modalRestriccionAbierto}
        mensaje={mensajeRestriccion}
        lastActiveRef={lastActiveRef}
        onClose={onCerrarRestriccion}
      />

      <ModalErrorAprobacion
        open={modalValidacionAbierto}
        errores={erroresValidacion}
        lastActiveRef={lastActiveRef}
        onClose={onCerrarValidacion}
      />

      <ModalConfirmacionAccion
        open={dialogAbierto}
        accionPendiente={accionPendiente}
        pedidoId={pedido.id}
        justificacion={justificacion}
        saving={saving}
        lastActiveRef={lastActiveRef}
        personalMantenimientoList={personalMantenimientoList}
        personalMantenimientoSeleccionadoId={personalMantenimientoSeleccionadoId}
        onPersonalMantenimientoChange={onPersonalMantenimientoChange}
        errorPersonalMantenimiento={errorPersonalMantenimiento}
        onClose={onCerrarDialogo}
        onConfirmar={onConfirmarAccion}
      />

    </Container>
  );
}
