# Pendientes Frontend

## Implementado

- **Unificar error de recursos obligatorios**: Se reemplazaron los 3 alerts individuales (equipos, materiales, reactivos) por un único mensaje de error global debajo de las secciones. El error desaparece automáticamente al agregar cualquier recurso.
- **Renombrar "Administrar Personas" a "Administrar Usuarios"**: Se actualizó el título de la página, el ítem del navbar y los comentarios en types.ts y api.ts.
- **Ocultar campo Rol al editar usuario**: El selector de Rol ahora solo se muestra al crear un usuario nuevo, no al editar. También se eliminó `rol` del payload de edición.
- **Stock por edificio en evaluación de pedidos**: Al evaluar un pedido, el stock de equipos, materiales y reactivos ahora se filtra por el edificio del laboratorio asignado. Los equipos movibles cuentan para todos los edificios. Se refetchea el stock al cambiar el laboratorio. Se agregó soporte de `edificioId` a los endpoints de disponibilidad de materiales y reactivos.
- **Fix secuencias PostgreSQL**: La seed inserta IDs fijos con `INSERT INTO usuarios (id, ...) VALUES (1, ...)` pero no reseteaba las secuencias `usuarios_id_seq` ni `actividad_id_seq`. Al crear un usuario desde el frontend, TypeORM generaba un `INSERT` sin ID explícito, la secuencia devolvía 1, y chocaba con el registro existente. Se agregaron los `setval` faltantes en `seed.ts` y se creó un script `fix-sequences.ts` que resetea todas las secuencias consultando el `MAX(id)` de cada tabla, sin necesidad de reseedear. Se ejecuta con `npm run fix-sequences`.