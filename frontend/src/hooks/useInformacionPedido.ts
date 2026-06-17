/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useRef, useState } from "react";
import type { UseFormGetValues, UseFormSetValue } from "react-hook-form";
import { apiDisponibilidad, apiEquipos, type Recurso } from "../services/api";
import type { RecursoItemForm } from "../types";
import type { FormPedidoFormValues } from "../pages/FormPedido/formPedidoConfig";

type LaboratorioConEdificio = {
  id: number;
  nombre: string;
  capacidad: number;
  edificio: { id: number; nombre: string; ubicacion: string };
};

interface UseInformacionPedidoParams {
  fecha: string;
  jornada: string;
  laboratorioId: number;
  getValues: UseFormGetValues<FormPedidoFormValues>;
  setValue: UseFormSetValue<FormPedidoFormValues>;
  laboratorios: LaboratorioConEdificio[];
  onEquiposNoDisponiblesRemovidos?: () => void;
  onLaboratorioNoDisponibleRemovido?: () => void;
}

interface UseInformacionPedidoReturn {
  // Estados de laboratorio
  laboratorioDisabled: boolean;
  laboratorioDisabledMessage: string;
  laboratorioError: string | undefined;
  laboratoriosDisponibles: LaboratorioConEdificio[];

  // Estados de equipos
  equiposDisabled: boolean;
  equiposDisabledMessage: string;
  equiposDisponibles: Recurso[];
  equiposStockPorRecurso: Record<number, number>;

  // Funciones de validación individuales
  validateFecha: (value: string) => boolean | string;
  validateJornada: (value: string) => boolean | string;
  validateDocente: (value: number) => boolean | string;
  validateLaboratorio: (value: number) => boolean | string;
  validateActividad: (value: string) => boolean | string;
  validateCantidadAlumnos: (value: string) => boolean | string;
}

export function useInformacionPedido({
  fecha,
  jornada,
  laboratorioId,
  getValues,
  setValue,
  laboratorios,
  onEquiposNoDisponiblesRemovidos,
  onLaboratorioNoDisponibleRemovido,
}: UseInformacionPedidoParams): UseInformacionPedidoReturn {
  const onEquiposNoDisponiblesRemovidosRef = useRef(onEquiposNoDisponiblesRemovidos);

  useEffect(() => {
    onEquiposNoDisponiblesRemovidosRef.current = onEquiposNoDisponiblesRemovidos;
  }, [onEquiposNoDisponiblesRemovidos]);

  const [laboratorioDisabled, setLaboratorioDisabled] = useState(true);
  const [laboratorioDisabledMessage, setLaboratorioDisabledMessage] = useState(
    "Seleccione fecha y jornada para ver laboratorios disponibles"
  );
  const [laboratorioError, setLaboratorioError] = useState<string | undefined>();
  const [laboratoriosDisponibles, setLaboratoriosDisponibles] = useState<LaboratorioConEdificio[]>([]);
  const [equiposDisabled, setEquiposDisabled] = useState(true);
  const [equiposDisabledMessage, setEquiposDisabledMessage] = useState(
    "Seleccione un laboratorio para agregar equipos"
  );
  const [equiposDisponibles, setEquiposDisponibles] = useState<Recurso[]>([]);
  const [equiposStockPorRecurso, setEquiposStockPorRecurso] = useState<Record<number, number>>({});

  // Efecto: Verificar disponibilidad de laboratorios
  useEffect(() => {
    const fetchLaboratoriosDisponibles = async () => {
      if (!fecha || !jornada) {
        // updating local state based on props change is intended here
        setLaboratorioDisabled(true);
        setLaboratorioDisabledMessage(
          "Seleccione fecha y jornada para ver laboratorios disponibles"
        );
        setLaboratorioError(undefined);
        setLaboratoriosDisponibles([]);
        return;
      }

      try {
        const response = await apiDisponibilidad.getLaboratorios(fecha, jornada);
        const disponibles = laboratorios.filter((laboratorio) =>
          response.laboratorios.some((laboratorioDisponible) => laboratorioDisponible.id === laboratorio.id && laboratorioDisponible.disponible)
        );

        setLaboratoriosDisponibles(disponibles);
        setLaboratorioDisabled(false);
        setLaboratorioDisabledMessage("");

        const laboratorioId = getValues("laboratorioId");
        if (laboratorioId && laboratorioId !== 0) {
          const labDisponible = response.laboratorios.find(
            (l) => l.id === laboratorioId && l.disponible
          );
          if (!labDisponible) {
            setLaboratorioError(
              `El laboratorio ya está reservado para el ${fecha} en la jornada ${jornada}. Seleccione otro laboratorio.`
            );
            setValue("laboratorioId", 0);
            onLaboratorioNoDisponibleRemovido?.();
          } else {
            setLaboratorioError(undefined);
          }
        }
      } catch (err) {
        console.error("Error al cargar laboratorios disponibles:", err);
        setLaboratorioDisabled(true);
        setLaboratorioDisabledMessage("Error al cargar laboratorios. Intente de nuevo.");
        setLaboratoriosDisponibles([]);
      }
    };

    fetchLaboratoriosDisponibles();
  }, [fecha, jornada, getValues, setValue, onLaboratorioNoDisponibleRemovido, laboratorios]);

  // Efecto: Cargar equipos del edificio del laboratorio seleccionado
  useEffect(() => {
    const laboratorioIdNum = Number(laboratorioId);
    const laboratorioSeleccionado = laboratorios.find((laboratorio) => Number(laboratorio.id) === laboratorioIdNum);

    if (!laboratorioIdNum || laboratorioIdNum === 0) {
      setEquiposDisabled(true);
      setEquiposDisabledMessage("Seleccione un laboratorio para agregar equipos");
      setEquiposDisponibles([]);

      const equiposActuales = getValues("equipos");
      if (equiposActuales.length > 0) {
        setValue("equipos", [], { shouldDirty: true, shouldValidate: true });
      }

      return;
    }

    if (!laboratorioSeleccionado?.edificio?.id) {
      setEquiposDisabled(true);
      setEquiposDisabledMessage("No se pudo determinar el edificio del laboratorio seleccionado");
      setEquiposDisponibles([]);
      return;
    }

    let cancelado = false;

    const fetchEquiposPorEdificio = async () => {
      setEquiposDisabled(true);
      setEquiposDisabledMessage("Cargando equipos disponibles...");

      try {
        const equiposResponse = await apiEquipos.getByEdificio(Number(laboratorioSeleccionado.edificio.id));
        if (cancelado) return;

        const equiposUnicos = new Map<number, Recurso>();
        const stockPorRecurso = new Map<number, number>();
        equiposResponse.forEach((equipo) => {
          if (equipo.recurso && !equiposUnicos.has(equipo.recurso.id)) {
            equiposUnicos.set(equipo.recurso.id, equipo.recurso);
          }
          if (equipo.recurso?.id) {
            stockPorRecurso.set(
              equipo.recurso.id,
              (stockPorRecurso.get(equipo.recurso.id) ?? 0) + 1
            );
          }
        });

        const equiposDisponiblesNuevos = Array.from(equiposUnicos.values());
        setEquiposDisponibles(equiposDisponiblesNuevos);
        setEquiposStockPorRecurso(Object.fromEntries(stockPorRecurso) as Record<number, number>);
        setEquiposDisabled(false);
        setEquiposDisabledMessage("");

        const equiposSeleccionados = getValues("equipos") as RecursoItemForm[];
        const idsDisponibles = new Set(equiposDisponiblesNuevos.map((equipo) => Number(equipo.id)));
        const equiposFiltrados = equiposSeleccionados.filter((equipo) => idsDisponibles.has(Number(equipo.recursoId)));

        if (equiposFiltrados.length !== equiposSeleccionados.length) {
          setValue("equipos", equiposFiltrados, { shouldDirty: true, shouldValidate: true });
          onEquiposNoDisponiblesRemovidosRef.current?.();
        }
      } catch (err) {
        console.error("Error al cargar equipos por edificio:", err);
        if (!cancelado) {
          setEquiposDisabled(true);
          setEquiposDisabledMessage("Error al cargar equipos. Intente de nuevo.");
          setEquiposDisponibles([]);
          setEquiposStockPorRecurso({});
        }
      }
    };

    fetchEquiposPorEdificio();

    return () => {
      cancelado = true;
    };
  }, [laboratorioId, laboratorios, getValues, setValue]);

  // Funciones de validación
  const validateFecha = (value: string): boolean | string => {
    if (!value) return true;
    const [year, month, day] = value.split("-").map(Number);
    const fechaSeleccionada = new Date(year, month - 1, day);
    const hoy = new Date();
    const fechaHoy = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());

    if (fechaSeleccionada.getDay() === 0) {
      return "Los domingos no están habilitados para pedidos";
    }
    return fechaSeleccionada >= fechaHoy || "La fecha debe ser hoy o posterior";
  };

  const validateJornada = (value: string): boolean | string => {
    return value ? true : "Debe seleccionar una jornada";
  };

  const validateDocente = (value: number): boolean | string => {
    return value && value !== 0 ? true : "Debe seleccionar un docente";
  };

  const validateLaboratorio = (value: number): boolean | string => {
    return value && value !== 0 ? true : "Debe seleccionar un laboratorio";
  };

  const validateActividad = (value: string): boolean | string => {
    if (!value) return "La actividad es obligatoria";
    const cleaned = value.replace(/\s/g, "");
    return cleaned.length >= 3 || "La actividad debe tener al menos 3 caracteres";
  };

  const validateCantidadAlumnos = (value: string): boolean | string => {
    return value && Number(value) >= 1
      ? true
      : "La cantidad debe ser al menos 1";
  };

  return {
    laboratorioDisabled,
    laboratorioDisabledMessage,
    laboratorioError,
    laboratoriosDisponibles,
    equiposDisabled,
    equiposDisabledMessage,
    equiposDisponibles,
    equiposStockPorRecurso,
    validateFecha,
    validateJornada,
    validateDocente,
    validateLaboratorio,
    validateActividad,
    validateCantidadAlumnos,
  };
}
