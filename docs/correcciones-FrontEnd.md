# Correcciones Frontend

## 1. Mostrar errores de backend en páginas (DetallePedido, TareasPedido, EvaluacionPedido)

### Problema
Al intentar acceder a una página (detalle del pedido, tareas o evaluación) y haber un error del backend (ej: pedido no existe, forbidden, error de servidor), solo se muestra "Pedido no encontrado" genérico sin el mensaje real del error.

### Solución

**DetallePedido.tsx (líneas 58-60):**
```typescript
} catch (err) {
  const mensajeError = err instanceof Error ? err.message : "Error al cargar el pedido";
  setError(mensajeError);
  console.error(err);
}
```

**DetallePedido.tsx (líneas 83-96) - Mostrar error real:**
```typescript
if (error || !pedido) {
  return (
    <Box sx={{ p: 4, textAlign: "center" }}>
      <Typography variant="h5" color="error">
        Error al cargar el pedido
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
        {error}
      </Typography>
      <Link
        component="button"
        onClick={handleVolver}
        sx={{ mt: 2 }}
      >
        Volver
      </Link>
    </Box>
  );
}
```

**EvaluacionPedido.tsx (líneas 92-94):**
```typescript
} catch (err) {
  const mensajeError = err instanceof Error ? err.message : "Error al cargar el pedido";
  setError(mensajeError);
  console.error(err);
}
```

**EvaluacionPedido.tsx (líneas 223-232) - Mostrar error real:**
```typescript
if (error || !pedido) {
  return (
    <Container maxWidth="md" sx={{ py: 6 }}>
      <Typography variant="h5" color="error">
        Error al cargar el pedido
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
        {error}
      </Typography>
      <Button sx={{ mt: 2 }} onClick={() => navigate(-1)}>
        Volver
      </Button>
    </Container>
  );
}
```

**TareasPedido.tsx** - Aplicar el mismo patrón de manejo de errores.

---

## 2. Mensajes de éxito/error en página de evaluación

### Problema
Al realizar cambios (cambiar cantidad, eliminar producto, cambiar laboratorio), los mensajes de éxito/error no se muestran correctamente. Además, los mensajes de error del backend (ej: cantidad mayor al stock) no se muestran.

### Solución

**EvaluacionPedido.tsx - handleLaboratorioChange (líneas 122-136):**
```typescript
const handleLaboratorioChange = async (laboratorio: string) => {
  if (!pedido) return;
  try {
    const laboratorioObj = laboratorios.find(l => l.nombre === laboratorio);
    if (laboratorioObj) {
      await apiPedidos.updateLaboratorioEvaluacion(pedido.id, laboratorioObj.id);
      setLaboratorio(laboratorio);
      setMensajeGuardado("Laboratorio actualizado correctamente");
      setTimeout(() => setMensajeGuardado(""), 3000);
    }
  } catch (err) {
    const mensajeError = err instanceof Error ? err.message : "Error al guardar laboratorio";
    setMensajeGuardado(mensajeError);
    setTimeout(() => setMensajeGuardado(""), 5000);
  }
};
```

**EvaluacionPedido.tsx - handleGuardarCantidad (líneas 138-148):**
```typescript
const handleGuardarCantidad = async (section: "equipos" | "materiales" | "reactivos", itemId: string, cantidad: number) => {
  if (!pedido) return;
  try {
    // Validar cantidad contra stock
    const stockActual = stockPorRecurso[itemId] ?? 0;
    if (cantidad > stockActual) {
      setMensajeGuardado(`Error: La cantidad solicitada (${cantidad}) excede el stock disponible (${stockActual})`);
      setTimeout(() => setMensajeGuardado(""), 5000);
      return;
    }

    await apiPedidos.updateCantidadRecurso(pedido.id, Number(itemId), cantidad, section);
    setMensajeGuardado("Cantidad actualizada correctamente");
    setTimeout(() => setMensajeGuardado(""), 3000);
  } catch (err) {
    const mensajeError = err instanceof Error ? err.message : "Error al guardar cantidad";
    setMensajeGuardado(mensajeError);
    setTimeout(() => setMensajeGuardado(""), 5000);
  }
};
```

**EvaluacionPedido.tsx - handleEliminarRecurso (líneas 150-160):**
```typescript
const handleEliminarRecurso = async (section: "equipos" | "materiales" | "reactivos", itemId: string) => {
  if (!pedido) return;
  try {
    await apiPedidos.eliminarRecursoEvaluacion(pedido.id, Number(itemId), section);
    setMensajeGuardado("Recurso eliminado del pedido correctamente");
    setTimeout(() => setMensajeGuardado(""), 3000);
  } catch (err) {
    const mensajeError = err instanceof Error ? err.message : "Error al eliminar recurso";
    setMensajeGuardado(mensajeError);
    setTimeout(() => setMensajeGuardado(""), 5000);
  }
};
```

**AccionesEvaluacion.tsx (líneas 71-75) - Mejorar visualización de mensajes:**
```typescript
{mensajeGuardado && (
  <Alert
    severity={mensajeGuardado.includes("Error") ? "error" : "success"}
    sx={{ mt: 2 }}
    onClose={() => setMensajeGuardado("")}
  >
    <Typography variant="body2">{mensajeGuardado}</Typography>
  </Alert>
)}
```

*Nota: Necesitas agregar `setMensajeGuardado` como prop al componente AccionesEvaluacion.*

---

## 3. Corregir bug de escribir 0 y luego otro número

### Problema
Cuando se coloca 0 en el campo de cantidad, no se puede escribir otro número después. Esto es porque el `Math.max(0, cantidad)` fuerza el valor a 0.

### Solución

**RecursosEditables.tsx - handleCantidadChange (líneas 75-95):**
```typescript
const handleCantidadChange = (
  section: "equipos" | "materiales" | "reactivos",
  itemId: string,
  cantidad: number
) => {
  // Permitir que el usuario escriba cualquier número, incluyendo vacío o 0
  // La validación se hace al intentar guardar
  const mapFn = (item: RecursoItem) =>
    item.id === itemId ? { ...item, cantidad: isNaN(cantidad) ? item.cantidad : cantidad } : item;

  if (section === "equipos") {
    const newEquipos = equipos.map(mapFn);
    notifyChange(newEquipos, materiales, reactivos, itemId, true);
  }
  if (section === "materiales") {
    const newMateriales = materiales.map(mapFn);
    notifyChange(equipos, newMateriales, reactivos, itemId, true);
  }
  if (section === "reactivos") {
    const newReactivos = reactivos.map(mapFn);
    notifyChange(equipos, materiales, newReactivos, itemId, true);
  }
};
```

**RecursosEditables.tsx - TextField (líneas 173-186):**
```typescript
<TextField
  type="number"
  size="small"
  value={item.cantidad}
  onChange={(event) => {
    const value = event.target.value;
    // Permitir valores vacíos temporalmente
    if (value === "") {
      handleCantidadChange(
        recurso.label.toLowerCase() as "equipos" | "materiales" | "reactivos",
        item.id,
        0
      );
    } else {
      handleCantidadChange(
        recurso.label.toLowerCase() as "equipos" | "materiales" | "reactivos",
        item.id,
        Number(value)
      );
    }
  }}
  slotProps={{ htmlInput: { min: 0, step: 1 } }}
  sx={{ width: 80 }}
/>
```

---

## 4. Cambiar estado a "En Curso" al evaluar pedido Pendiente

### Problema
Cuando se hace clic en "Evaluar pedido" desde un pedido en estado "Pendiente", el estado no se cambia a "En Curso".

### Solución

**DetallePedido.tsx - Botón "Evaluar pedido" (líneas 193-195):**
```typescript
<Button
  variant="outlined"
  size="small"
  onClick={async () => {
    if (pedido?.estado === "Pendiente") {
      try {
        await apiPedidos.updateEstado(pedido.id, "En Curso");
        setPedido({ ...pedido, estado: "En Curso" });
      } catch (err) {
        console.error("Error al actualizar estado:", err);
      }
    }
    navigate(`/pedidos/${id}/evaluacion`);
  }}
>
  Evaluar pedido
</Button>
```

---

## 5. Validar estado "En Curso" para aprobar/rechazar

### Problema
Un pedido debe poder aprobarse o rechazarse solo si está en estado "En Curso". Si ya está Aceptado o Rechazado, debe mostrar un modal con el mensaje del backend.

### Solución

**EvaluacionPedido.tsx - Agregar estado para modal de restricción:**
```typescript
const [modalRestriccionAbierto, setModalRestriccionAbierto] = useState(false);
const [mensajeRestriccion, setMensajeRestriccion] = useState("");
```

**EvaluacionPedido.tsx - handleAbrirDialog (actualizado):**
```typescript
const handleAbrirDialog = (accion: "aprobado" | "rechazado") => {
  if (!pedido) return;

  // Verificar que el pedido esté en estado "En Curso"
  if (pedido.estado !== "En Curso") {
    setMensajeRestriccion(
      `No es posible ${accion === "aprobado" ? "aprobar" : "rechazar"} el pedido. ` +
      `El pedido se encuentra en estado "${pedido.estado}". Solo los pedidos en estado "En Curso" pueden ser aprobados o rechazados.`
    );
    setModalRestriccionAbierto(true);
    return;
  }

  setAccionPendiente(accion);
  setDialogAbierto(true);
};
```

**EvaluacionPedido.tsx - Modal de restricción (agregar antes del Dialog de confirmación):**
```typescript
<Dialog
  open={modalRestriccionAbierto}
  onClose={() => setModalRestriccionAbierto(false)}
>
  <DialogTitle color="warning">
    Acción no permitida
  </DialogTitle>
  <DialogContent>
    <DialogContentText>
      {mensajeRestriccion}
    </DialogContentText>
  </DialogContent>
  <DialogActions>
    <Button onClick={() => setModalRestriccionAbierto(false)} variant="contained">
      Aceptar
    </Button>
  </DialogActions>
</Dialog>
```

**EvaluacionPedido.tsx - Propagar cambio de estado al pedido local después de aprobar/rechazar:**
```typescript
const handleConfirmarAccion = async () => {
  if (!accionPendiente || !pedido) return;

  try {
    const nuevoEstado = accionPendiente === "aprobado" ? "Aceptado" : "Rechazado";
    await apiPedidos.updateEstado(pedido.id, nuevoEstado);

    // Actualizar el estado local del pedido
    setPedido({ ...pedido, estado: nuevoEstado });

    setDialogAbierto(false);
    setMensajeGuardado(
      accionPendiente === "aprobado"
        ? "Pedido aprobado exitosamente."
        : "Pedido rechazado."
    );

    setTimeout(() => {
      navigate(-1);
    }, 1500);
  } catch (err) {
    console.error("Error al actualizar estado:", err);
    const mensajeError = err instanceof Error ? err.message : "Error al guardar los cambios.";
    setMensajeGuardado(mensajeError);
    setTimeout(() => setMensajeGuardado(""), 5000);
  }
};
```

**AccionesEvaluacion.tsx - Deshabilitar botones según estado del pedido:**
```typescript
interface AccionesEvaluacionProps {
  // ... existing props
  estadoPedido?: string;
}

// Dentro del componente:
const puedeAccionar = estadoPedido === "En Curso" && !hayCambiosSinGuardar;
const canApprobar = puedeAccionar && puedeAprobar;
const canRechazar = puedeAccionar;

// En los botones:
disabled={!canApprobar} // para aprobar
disabled={!canRechazar} // para rechazar
```

---

## Resumen de archivos a modificar

| Archivo | Cambios |
|---------|---------|
| `DetallePedido.tsx` | 1, 4, agregar estado local del pedido |
| `EvaluacionPedido.tsx` | 1, 2, 5, 6 |
| `RecursosEditables.tsx` | 3 |
| `AccionesEvaluacion.tsx` | 2, 5, 6 |
| `TareasPedido.tsx` | 1 (si existe) |