# Seed Data — Documentación Completa

## Configuración
- **Base de datos:** PostgreSQL (`gestionlabs`)
- **Modo:** `dropSchema: true` + `synchronize: true` (borra y recrea tablas en cada ejecución)
- **Contraseña de usuarios:** `123456` (hasheada con bcrypt, salt rounds = 10)

---

## Entidades Maestras

### Docentes (5)
| ID | Nombre |
|----|--------|
| 1 | Juan Pérez |
| 2 | María García |
| 3 | Carlos López |
| 4 | Ana Martínez |
| 5 | Roberto Sánchez |

### Edificios (2)
| ID | Nombre | Ubicación |
|----|--------|-----------|
| 1 | Edificio Malvinas Argentinas | Sede Origone |
| 2 | Gratuidad Universitaria | Sede Origone |

### Laboratorios (6)
| ID | Nombre | Capacidad | Edificio |
|----|--------|-----------|----------|
| 1 | Laboratorio de Ciencias Naturales (IE 01) | 30 | Malvinas Argentinas |
| 2 | Sala de Microscopía de Alta Resolución (IE 06) | 25 | Malvinas Argentinas |
| 3 | Unidad de Laboratorio (MA-007) | 20 | Malvinas Argentinas |
| 4 | Laboratorio de Biotecnología (IE 08) | 30 | Gratuidad Universitaria |
| 5 | Sala de Cultivo Celular (IE 02) | 20 | Gratuidad Universitaria |
| 6 | Laboratorio de Desarrollo y Producción Vegetal (IE 07) | 25 | Gratuidad Universitaria |

### Tipos de Recurso (4)
| ID | Nombre |
|----|--------|
| 1 | equipo |
| 2 | material |
| 3 | reactivo |
| 4 | sustancia_basica |

### Recursos (18)
| ID | Nombre | Tipo | Requiere Prep. | Unidad | Reutilizable |
|----|--------|------|:---:|--------|:---:|
| 1 | Microscopio | equipo | No | unidades | Sí |
| 2 | Balanza analítica | equipo | No | unidades | Sí |
| 3 | Espectrofotómetro | equipo | No | unidades | Sí |
| 4 | Centrífuga | equipo | No | unidades | Sí |
| 5 | pH-metro | equipo | No | unidades | Sí |
| 6 | Pipetas | material | No | unidades | Sí |
| 7 | Tubos de ensayo | material | No | unidades | No |
| 8 | Placas de Petri | material | No | unidades | No |
| 9 | Vasos de precipitado | material | No | unidades | Sí |
| 10 | Matraces Erlenmeyer | material | No | unidades | Sí |
| 11 | Cloruro de sodio | reactivo | No | kg | No |
| 12 | Ácido sulfúrico | reactivo | **Sí** | litros | No |
| 13 | Hidróxido de sodio | reactivo | **Sí** | kg | No |
| 14 | Etanol | reactivo | No | litros | No |
| 15 | Agua destilada | sustancia_basica | No | litros | No |
| 16 | Solución buffer pH 7 | sustancia_basica | No | litros | No |
| 17 | Solución salina | sustancia_basica | No | litros | No |
| 18 | Alcohol 70% | sustancia_basica | No | litros | No |

### Equipos (19)
| ID | Recurso | Estado | Laboratorio | Movible | Usos Totales | Usos Restantes |
|:--:|:-------:|:------:|:-----------:|:-------:|:------------:|:--------------:|
| 1 | Microscopio | disponible | Lab CC NN (IE 01) | Sí | 10 | 10 |
| 2 | Microscopio | disponible | Lab CC NN (IE 01) | Sí | 10 | 10 |
| 3 | Microscopio | disponible | Unidad Lab (MA-007) | Sí | 10 | 10 |
| 4 | Microscopio | disponible | Sala Microscopía (IE 06) | Sí | 10 | 10 |
| 5 | Microscopio | disponible | Unidad Lab (MA-007) | Sí | 10 | 10 |
| 6 | Microscopio | disponible | Unidad Lab (MA-007) | Sí | 10 | 10 |
| 7 | Balanza analítica | disponible | Sala Microscopía (IE 06) | No | 8 | 8 |
| 8 | Balanza analítica | disponible | Sala Microscopía (IE 06) | No | 8 | 8 |
| 9 | Balanza analítica | disponible | Sala Microscopía (IE 06) | No | 8 | 8 |
| 10 | Balanza analítica | disponible | Unidad Lab (MA-007) | No | 8 | 8 |
| 11 | Espectrofotómetro | disponible | Unidad Lab (MA-007) | No | 15 | 15 |
| 12 | Espectrofotómetro | disponible | Unidad Lab (MA-007) | No | 15 | **14** |
| 13 | Centrífuga | disponible | Unidad Lab (MA-007) | No | 8 | **1** |
| 14 | Centrífuga | **fuera_servicio** | Unidad Lab (MA-007) | No | 8 | **7** |
| 15 | Centrífuga | **fuera_servicio** | Unidad Lab (MA-007) | No | 8 | **7** |
| 16 | pH-metro | disponible | Lab CC NN (IE 01) | Sí | 10 | 10 |
| 17 | pH-metro | disponible | Lab CC NN (IE 01) | Sí | 10 | 10 |
| 18 | pH-metro | disponible | Lab CC NN (IE 01) | Sí | 10 | 10 |
| 19 | pH-metro | disponible | Unidad Lab (MA-007) | Sí | 10 | 10 |

### Personal de Mantenimiento (5)
| ID | Nombre |
|----|--------|
| 1 | Carlos Gómez |
| 2 | Laura Rodríguez |
| 3 | Pedro Fernández |
| 4 | María López |
| 5 | Jorge Martínez |

### Usuarios (11)
| ID | Email | Rol | Nombre | Apellido | Docente/Mantenimiento |
|:--:|-------|:---:|--------|----------|:---------------------:|
| 1 | juan.perez@unahur.edu.ar | Docente | Juan | Pérez | Docente 1 |
| 2 | maria.garcia@unahur.edu.ar | Docente | María | García | Docente 2 |
| 3 | carlos.lopez@unahur.edu.ar | Docente | Carlos | López | Docente 3 |
| 4 | ana.martinez@unahur.edu.ar | Docente | Ana | Martínez | Docente 4 |
| 5 | roberto.sanchez@unahur.edu.ar | Docente | Roberto | Sánchez | Docente 5 |
| 6 | carlos.gomez@unahur.edu.ar | Mantenimiento | Carlos | Gómez | Personal 1 |
| 7 | laura.rodriguez@unahur.edu.ar | Mantenimiento | Laura | Rodríguez | Personal 2 |
| 8 | pedro.fernandez@unahur.edu.ar | Mantenimiento | Pedro | Fernández | Personal 3 |
| 9 | maria.lopez@unahur.edu.ar | Mantenimiento | María | López | Personal 4 |
| 10 | jorge.martinez@unahur.edu.ar | Mantenimiento | Jorge | Martínez | Personal 5 |
| 11 | gestor@unahur.edu.ar | Gestor | Gestor | Principal | — |
| | | | | | |
| **Contraseña común:** | `123456` | | | | |

---

## Actividades (11)

### Actividad 1: Microscopía de Células
- **Laboratorio:** Unidad de Laboratorio (MA-007) (Lab 3)
- **Descripción:** Observación de células vegetales y animales al microscopio
- **Recursos:**
  - 1 × Microscopio (equipo)
  - 1 × Placas de Petri (material)
  - 0.01 × Etanol (reactivo)

### Actividad 2: Síntesis de Ácido Acetilsalicílico
- **Laboratorio:** Sala de Microscopía de Alta Resolución (IE 06) (Lab 2)
- **Descripción:** Síntesis y purificación de aspirina
- **Recursos:**
  - 1 × Balanza analítica (equipo)
  - 1 × pH-metro (equipo)
  - 1 × Vasos de precipitado (material)
  - 1 × Matraces Erlenmeyer (material)
  - 0.01 × Ácido sulfúrico (reactivo)
  - 0.01 × Etanol (reactivo)

### Actividad 3: Electroforesis en Gel
- **Laboratorio:** Unidad de Laboratorio (MA-007) (Lab 3)
- **Descripción:** Separación de moléculas por electroforesis
- **Recursos:**
  - 1 × Centrífuga (equipo)
  - 1 × Placas de Petri (material)

### Actividad 4: Titulación Ácido-Base
- **Laboratorio:** Lab CC NN (IE 01) (Lab 1)
- **Descripción:** Valoración de soluciones ácidas y básicas
- **Recursos:**
  - 1 × pH-metro (equipo)
  - 1 × Balanza analítica (equipo)
  - 1 × Pipetas (material)
  - 1 × Vasos de precipitado (material)
  - 0.01 × Ácido sulfúrico (reactivo)
  - 0.01 × Hidróxido de sodio (reactivo)

### Actividad 5: Cromatografía en Papel
- **Laboratorio:** Lab CC NN (IE 01) (Lab 1)
- **Descripción:** Separación de pigmentos por cromatografía
- **Recursos:**
  - 1 × Vasos de precipitado (material)
  - 1 × Pipetas (material)
  - 0.01 × Etanol (reactivo)

### Actividad 6: Preparación de Soluciones Buffer
- **Laboratorio:** Sala de Microscopía de Alta Resolución (IE 06) (Lab 2)
- **Descripción:** Elaboración de soluciones tampón de pH conocido
- **Recursos:**
  - 1 × Balanza analítica (equipo)
  - 1 × pH-metro (equipo)
  - 1 × Matraces Erlenmeyer (material)
  - 1 × Vasos de precipitado (material)
  - 0.01 × Cloruro de sodio (reactivo)

### Actividad 7: Cultivo de Microorganismos
- **Laboratorio:** Unidad de Laboratorio (MA-007) (Lab 3)
- **Descripción:** Siembra y cultivo de bacterias en medio sólido
- **Recursos:**
  - 1 × Microscopio (equipo)
  - 1 × Placas de Petri (material)
  - 0.01 × Etanol (reactivo)

### Actividad 8: Espectrofotometría UV-Vis
- **Laboratorio:** Unidad de Laboratorio (MA-007) (Lab 3)
- **Descripción:** Medición de absorbancia de muestras
- **Recursos:**
  - 1 × Espectrofotómetro (equipo)
  - 1 × Centrífuga (equipo)

### Actividad 9: Destilación Simple
- **Laboratorio:** Lab CC NN (IE 01) (Lab 1)
- **Descripción:** Separación de líquidos por punto de ebullición
- **Recursos:**
  - 1 × Matraces Erlenmeyer (material)
  - 1 × Vasos de precipitado (material)
  - 0.01 × Etanol (reactivo)

### Actividad 10: Determinación de pH en Muestras
- **Laboratorio:** Lab CC NN (IE 01) (Lab 1)
- **Descripción:** Medición de pH de distintas soluciones problema
- **Recursos:**
  - 1 × pH-metro (equipo)
  - 1 × Pipetas (material)
  - 1 × Vasos de precipitado (material)
  - 0.01 × Ácido sulfúrico (reactivo)

### Actividad 11: Análisis de Muestras
- **Laboratorio:** Unidad de Laboratorio (MA-007) (Lab 3)
- **Descripción:** Análisis de muestras con centrífuga y preparación de soluciones
- **Recursos:**
  - 1 × Centrífuga (equipo)
  - 1 × Placas de Petri (material)
  - 1 × Pipetas (material)
  - 0.01 × Ácido sulfúrico (reactivo)
  - 0.01 × Cloruro de sodio (reactivo)

---

## Reactivos vinculados a Sustancias Básicas (3)

| ID | Reactivo | Sustancia Básica | Cantidad |
|:--:|:--------:|:----------------:|:--------:|
| 1 | Ácido sulfúrico (12) | Agua destilada (15) | 0.5 |
| 2 | Ácido sulfúrico (12) | Solución buffer pH 7 (16) | 0.5 |
| 3 | Hidróxido de sodio (13) | Agua destilada (15) | 0.5 |

---

## Stock (23)

### Edificio Malvinas Argentinas
| ID | Recurso | Cantidad Actual |
|:--:|---------|:---------------:|
| 1 | Microscopio | 20 |
| 2 | Balanza analítica | 5 |
| 5 | pH-metro | 10 |
| 6 | Pipetas | 96 |
| 7 | Tubos de ensayo | 131 |
| 9 | Vasos de precipitado | 78 |
| 10 | Matraces Erlenmeyer | 60 |
| 11 | Cloruro de sodio | 3 |
| 12 | Ácido sulfúrico | 5 |
| 13 | Hidróxido de sodio | 5 |
| 14 | Etanol | 5 |
| 15 | Agua destilada | 2.75 |
| 16 | Solución buffer pH 7 | 18.0 |
| 17 | Solución salina | 8 |
| 18 | Alcohol 70% | 3 |

### Edificio Gratuidad Universitaria
| ID | Recurso | Cantidad Actual |
|:--:|---------|:---------------:|
| 3 | Espectrofotómetro | 3 |
| 4 | Centrífuga | 8 |
| 8 | Placas de Petri | 46 |
| 19 | Microscopio | **0** |
| 20 | Cloruro de sodio | 2 |
| 21 | Etanol | 2 |
| 22 | Hidróxido de sodio | 0 |
| 23 | Ácido sulfúrico | 0 |

---

## Movimientos de Stock (53)

### Ingresos iniciales (23 movimientos)
Registros de ingreso inicial para todos los items de stock en sus respectivos edificios (ids 1–21, 52–53 agregados para cubrir desechos en Gratuidad Universitaria). Incluye dos ingresos para `Solución buffer pH 7` (0.75 + 19.5 = 20.25 total inicial).

### Movimientos por pedidos (30 movimientos, ids 22–51)
Ver detalle de cada pedido abajo para los movimientos asociados. Tipos de movimiento: `ingreso`, `en_uso`, `desecho`, `expirado`, `rotura`.

---

## Pedidos en Detalle

---

### Pedido 1 — "Practicas de biologia"
| Campo | Valor |
|-------|-------|
| **Docente** | Juan Pérez (1) |
| **Fecha** | 2026-06-17 |
| **Jornada** | Tarde |
| **Estado** | Aceptado |
| **Laboratorio** | Unidad de Laboratorio (MA-007) (3) |
| **Cant. Alumnos** | 20 |
| **Personal Mant.** | Carlos Gómez (1) |
| **Creado en** | 2026-06-17 16:57:07 |

#### Recursos del Pedido (PedidoRecurso)
| ID | Recurso | Tipo | Cantidad |
|:--:|---------|:----:|:--------:|
| 1 | Centrífuga (4) | equipo | 1 |
| 2 | Pipetas (6) | material | 16 |
| 3 | Ácido sulfúrico (12) | reactivo | 2.5 |
| 30 | Microscopio (1) | equipo | 2 |
| 31 | Tubos de ensayo (7) | material | 10 |
| 32 | Hidróxido de sodio (13) | reactivo | 1 |

#### Historial
| # | Fecha | Tipo | Descripción |
|:-:|------|:----:|-------------|
| 1 | 17/06 16:57:07 | creacion | Pedido creado. Equipos: Centrífuga 1. Materiales: Pipetas 17. Reactivos: Ácido sulfúrico 2.5 |
| 2 | 17/06 16:57:32 | edicion | Cantidades modificadas: Pipetas 17 → 16 |
| 10 | 17/06 17:42:48 | cambio_estado | Pendiente → En Curso |
| 11 | 17/06 17:42:59 | cambio_estado | En Curso → Aceptado |
| 12 | 17/06 17:42:59 | cambio_estado | Pedido aprobado. Stock actualizado automáticamente |
| 13 | 17/06 17:42:59 | creacion_tarea | 5 tareas de preparación generadas automáticamente |
| 14 | 17/06 18:16:33 | cambio_estado_tarea | 5 tareas actualizadas a completada |

#### Movimientos de Stock
| # | Recurso | Edificio | Tipo | Cantidad |
|:-:|:-------:|:--------:|:----:|:--------:|
| 22 | Microscopio (1) | Gratuidad Universitaria (2) | en_uso | 2 |
| 23 | Tubos de ensayo (7) | Malvinas Argentinas (1) | desecho | 10 |
| 24 | Agua destilada (15) | Malvinas Argentinas (1) | desecho | 1.25 |
| 25 | Hidróxido de sodio (13) | Gratuidad Universitaria (2) | desecho | 1 |
| 29 | Solución buffer pH 7 (16) | Malvinas Argentinas (1) | desecho | 1.25 |

#### Tareas (todas completadas)
| # | Descripción | Tipo |
|:-:|-------------|:----:|
| 4 | Recoger Centrífuga (1 uds) de Sala Cultivo Celular (Grat. Univ.) | pre-clase |
| 5 | Recoger Pipetas (16 uds) del depósito de Malvinas Argentinas | pre-clase |
| 6 | Preparar Ácido sulfúrico (2.5 litros) | pre-clase |
| 35 | Recoger Agua destilada (1.25 litros) del depósito de Malvinas Argentinas | pre-clase |
| 36 | Recoger Solución buffer pH 7 (1.25 litros) del depósito de Malvinas Argentinas | pre-clase |
| 7 | Devolver Centrífuga (1 uds) a Sala Cultivo Celular (Grat. Univ.) | post-clase |
| 8 | Devolver Pipetas (16 uds) al depósito de Malvinas Argentinas | post-clase |

#### Reservas
- **Laboratorio:** Unidad de Laboratorio (MA-007) — Tarde 17/06
- **Recurso:** Pipetas (16), Ácido sulfúrico (2.5) — Tarde 17/06
- **Equipo:** Centrífuga #13 — Tarde 17/06

#### Historial de Equipos
- Equipo 13 (Centrífuga): uso en pedido 1, usos restantes: 7

---

### Pedido 2 — "Práctica de Química Inorgánica"
| Campo | Valor |
|-------|-------|
| **Docente** | Juan Pérez (1) |
| **Fecha** | 2026-06-20 |
| **Jornada** | Tarde |
| **Estado** | Aceptado |
| **Laboratorio** | Unidad de Laboratorio (MA-007) (3) |
| **Cant. Alumnos** | 18 |
| **Personal Mant.** | Carlos Gómez (1) |
| **Creado en** | 2026-06-17 17:12:02 |

#### Recursos del Pedido
| ID | Recurso | Tipo | Cantidad |
|:--:|---------|:----:|:--------:|
| 4 | Microscopio (1) | equipo | 2 |
| 5 | Tubos de ensayo (7) | material | 10 |
| 6 | Hidróxido de sodio (13) | reactivo | 1 |
| 33 | Centrífuga (4) | equipo | 1 |
| 34 | Pipetas (6) | material | 20 |
| 35 | Ácido sulfúrico (12) | reactivo | 2.5 |

#### Historial
| # | Fecha | Tipo | Descripción |
|:-:|:-----:|:----:|-------------|
| 3 | 17/06 17:12:02 | creacion | Pedido creado. Equipos: Microscopio 3. Materiales: Tubos ensayo 10. Reactivos: Hidróxido sodio 1 |
| 4 | 17/06 17:12:48 | edicion | Microscopio 3 → 2 |
| 5 | 17/06 17:13:25 | cambio_estado | Pendiente → En Curso |
| 6 | 17/06 17:15:26 | cambio_estado | En Curso → Aceptado |
| 7 | 17/06 17:15:26 | cambio_estado | Pedido aprobado. Stock actualizado |
| 8 | 17/06 17:15:26 | creacion_tarea | 3 tareas de preparación generadas |
| 9 | 17/06 17:42:02 | cambio_estado_tarea | 2 tareas actualizadas a pendiente |

#### Movimientos de Stock
| # | Recurso | Edificio | Tipo | Cantidad |
|:-:|:-------:|:--------:|:----:|:--------:|
| 26 | Centrífuga (4) | Gratuidad Univ. (2) | en_uso | 1 |
| 27 | Pipetas (6) | Malvinas Argentinas (1) | en_uso | 16 |
| 28 | Agua destilada (15) | Malvinas Argentinas (1) | desecho | 0.5 |
| 30 | Ácido sulfúrico (12) | Gratuidad Univ. (2) | desecho | 2.5 |
| 31 | Pipetas (6) | Malvinas Argentinas (1) | expirado | 4 |

#### Tareas (pendientes)
| # | Descripción | Tipo |
|:-:|-------------|:----:|
| 1 | Recoger Microscopio (2 uds) de Sala Cultivo Celular (Grat. Univ.) | pre-clase |
| 2 | Preparar Hidróxido de sodio (1 kg) | pre-clase |
| 37 | Recoger Agua destilada (0.5 litros) del depósito de Malvinas Argentinas | pre-clase |
| 3 | Devolver Microscopio (2 uds) a Sala Cultivo Celular (Grat. Univ.) | post-clase |

#### Reservas
- **Laboratorio:** Unidad de Laboratorio (MA-007) — Tarde 20/06
- **Recurso:** Tubos de ensayo (10), Hidróxido de sodio (1) — Tarde 20/06
- **Equipo:** Microscopio #5, Microscopio #6 — Tarde 20/06

#### Historial de Equipos
- Equipo 13 (Centrífuga): uso en pedido 2, usos restantes: 6

---

### Pedido 3 — "Practicas de fisica" (RECHAZADO)
| Campo | Valor |
|-------|-------|
| **Docente** | Carlos López (3) |
| **Fecha** | 2026-06-17 |
| **Jornada** | Noche |
| **Estado** | Rechazado |
| **Laboratorio** | Unidad de Laboratorio (MA-007) (3) |
| **Cant. Alumnos** | 24 |
| **Justificación** | El laboratorio no cuenta con la capacidad suficiente |
| **Creado en** | 2026-06-17 18:37:24 |

#### Recursos del Pedido
| ID | Recurso | Tipo | Cantidad |
|:--:|---------|:----:|:--------:|
| 7 | Microscopio (1) | equipo | 1 |
| 8 | Vasos de precipitado (9) | material | 16 |
| 9 | Etanol (14) | reactivo | 2 |
| 10 | Cloruro de sodio (11) | reactivo | 1.25 |

#### Historial
| # | Fecha | Tipo | Descripción |
|:-:|:-----:|:----:|-------------|
| 15 | 17/06 18:37:24 | creacion | Pedido creado. Equipos: Microscopio 1. Materiales: Vasos precipitado 16. Reactivos: Etanol 2, Cloruro sodio 1 |
| 16 | 17/06 18:37:38 | edicion | Cloruro de sodio 1 → 1.25 |
| 17 | 17/06 18:38:10 | cambio_estado | Pendiente → En Curso |
| 18 | 17/06 18:38:47 | cambio_estado | En Curso → Rechazado |
| 19 | 17/06 18:38:47 | cambio_estado | Rechazado. Justificación: capacidad insuficiente |

**Nota:** Sin movimientos de stock, sin tareas, sin reservas (rechazado antes de aprobar).

---

### Pedido 4 — "Practicas de fisica"
| Campo | Valor |
|-------|-------|
| **Docente** | Carlos López (3) |
| **Fecha** | 2026-06-17 |
| **Jornada** | Noche |
| **Estado** | Aceptado |
| **Laboratorio** | Unidad de Laboratorio (MA-007) (3) |
| **Cant. Alumnos** | 18 |
| **Personal Mant.** | Laura Rodríguez (2) |
| **Creado en** | 2026-06-17 18:39:49 |

#### Recursos del Pedido
| ID | Recurso | Tipo | Cantidad |
|:--:|---------|:----:|:--------:|
| 11 | Espectrofotómetro (3) | equipo | 1 |
| 12 | Placas de Petri (8) | material | 4 |
| 13 | Vasos de precipitado (9) | material | 9 |
| 14 | Ácido sulfúrico (12) | reactivo | 2 |
| 36 | Centrífuga (4) | equipo | 1 |

#### Historial
| # | Fecha | Tipo | Descripción |
|:-:|:-----:|:----:|-------------|
| 20 | 17/06 18:39:49 | creacion | Pedido creado. Equipos: Espectrofotómetro 1. Materiales: Placas Petri 4, Vasos precipitado 9. Reactivos: Ácido sulfúrico 2 |
| 21 | 17/06 18:40:14 | cambio_estado | Pendiente → En Curso |
| 22 | 17/06 18:42:31 | cambio_estado | En Curso → Aceptado |
| 23 | 17/06 18:42:31 | cambio_estado | Pedido aprobado. Stock actualizado |
| 24 | 17/06 18:42:31 | creacion_tarea | 6 tareas de preparación generadas |
| 25 | 17/06 18:48:44 | cambio_estado_tarea | 6 tareas actualizadas a completada |

#### Movimientos de Stock
| # | Recurso | Edificio | Tipo | Cantidad |
|:-:|:-------:|:--------:|:----:|:--------:|
| 32 | Espectrofotómetro (3) | Gratuidad Univ. (2) | en_uso | 1 |
| 33 | Placas de Petri (8) | Gratuidad Univ. (2) | desecho | 4 |
| 34 | Vasos de precipitado (9) | Malvinas Argentinas (1) | en_uso | 9 |
| 35 | Agua destilada (15) | Malvinas Argentinas (1) | desecho | 1.0 |
| 36 | Solución buffer pH 7 (16) | Malvinas Argentinas (1) | desecho | 1.0 |
| 37 | Ácido sulfúrico (12) | Gratuidad Univ. (2) | desecho | 2 |
| 38 | Vasos de precipitado (9) | Malvinas Argentinas (1) | rotura | 2 |

#### Tareas (completadas)
| # | Descripción | Tipo |
|:-:|-------------|:----:|
| 9 | Recoger Espectrofotómetro (1 uds) de Sala Cultivo Celular (Grat. Univ.) | pre-clase |
| 10 | Recoger Placas de Petri (4 uds) del depósito de Gratuidad Universitaria | pre-clase |
| 11 | Recoger Vasos de precipitado (9 uds) del depósito de Malvinas Argentinas | pre-clase |
| 12 | Preparar Ácido sulfúrico (2 litros) | pre-clase |
| 38 | Recoger Agua destilada (1 litro) del depósito de Malvinas Argentinas | pre-clase |
| 39 | Recoger Solución buffer pH 7 (1 litro) del depósito de Malvinas Argentinas | pre-clase |
| 13 | Devolver Espectrofotómetro (1 uds) a Sala Cultivo Celular (Grat. Univ.) | post-clase |
| 14 | Devolver Vasos de precipitado (9 uds) al depósito de Malvinas Argentinas | post-clase |

#### Reservas
- **Laboratorio:** Unidad de Laboratorio (MA-007) — Noche 17/06
- **Recurso:** Placas de Petri (4), Vasos de precipitado (9), Ácido sulfúrico (2) — Noche 17/06
- **Equipo:** Espectrofotómetro #12 — Noche 17/06

#### Historial de Equipos
- Equipo 12 (Espectrofotómetro): uso en pedido 4, usos restantes: 14
- Equipo 13 (Centrífuga): uso en pedido 4, usos restantes: 5

---

### Pedido 5 — "Practica de quimica organica"
| Campo | Valor |
|-------|-------|
| **Docente** | Carlos López (3) |
| **Fecha** | 2026-06-18 |
| **Jornada** | Tarde |
| **Estado** | Aceptado |
| **Laboratorio** | Lab CC NN (IE 01) (1) |
| **Cant. Alumnos** | 17 |
| **Personal Mant.** | María López (4) |
| **Creado en** | 2026-06-17 19:39:34 |

#### Recursos del Pedido
| ID | Recurso | Tipo | Cantidad |
|:--:|---------|:----:|:--------:|
| 15 | Microscopio (1) | equipo | 2 |
| 16 | Matraces Erlenmeyer (10) | material | 20 |
| 17 | Cloruro de sodio (11) | reactivo | 6 |
| 37 | Centrífuga (4) | equipo | 1 |

#### Historial
| # | Fecha | Tipo | Descripción |
|:-:|:-----:|:----:|-------------|
| 26 | 17/06 19:39:34 | creacion | Pedido creado. Equipos: Microscopio 2. Materiales: Matraces 20. Reactivos: Cloruro sodio 6 |
| 27 | 17/06 19:40:00 | cambio_estado | Pendiente → En Curso |
| 28 | 17/06 19:40:05 | cambio_estado | En Curso → Aceptado |
| 29 | 17/06 19:40:05 | cambio_estado | Pedido aprobado. Stock actualizado |
| 30 | 17/06 19:40:05 | creacion_tarea | 3 tareas de preparación generadas |
| 31 | 17/06 19:41:11 | cambio_estado_tarea | 3 tareas actualizadas a pendiente |

#### Movimientos de Stock
| # | Recurso | Edificio | Tipo | Cantidad |
|:-:|:-------:|:--------:|:----:|:--------:|
| 39 | Microscopio (1) | Malvinas Argentinas (1) | en_uso | 2 |
| 40 | Matraces Erlenmeyer (10) | Malvinas Argentinas (1) | en_uso | 20 |
| 41 | Cloruro de sodio (11) | Malvinas Argentinas (1) | desecho | 6 |

#### Tareas (pendientes)
| # | Descripción | Tipo |
|:-:|-------------|:----:|
| 15 | Recoger Microscopio (2 uds) de Lab CC NN (IE 01) (Malvinas Argentinas) | pre-clase |
| 16 | Recoger Matraces Erlenmeyer (20 uds) del depósito de Malvinas Argentinas | pre-clase |
| 17 | Recoger Cloruro de sodio (6 kg) del depósito de Malvinas Argentinas | pre-clase |
| 18 | Devolver Microscopio (2 uds) a Lab CC NN (IE 01) (Malvinas Argentinas) | post-clase |
| 19 | Devolver Matraces Erlenmeyer (20 uds) al depósito de Malvinas Argentinas | post-clase |

#### Reservas
- **Laboratorio:** Lab CC NN (IE 01) — Tarde 18/06
- **Recurso:** Matraces Erlenmeyer (20), Cloruro de sodio (6) — Tarde 18/06
- **Equipo:** Microscopio #1, Microscopio #2 — Tarde 18/06

#### Historial de Equipos
- Equipo 13 (Centrífuga): uso en pedido 5, usos restantes: 4

---

### Pedido 6 — "Practicas de Microbiologia"
| Campo | Valor |
|-------|-------|
| **Docente** | Roberto Sánchez (5) |
| **Fecha** | 2026-06-19 |
| **Jornada** | Mañana |
| **Estado** | Aceptado |
| **Laboratorio** | Unidad de Laboratorio (MA-007) (3) |
| **Cant. Alumnos** | 20 |
| **Personal Mant.** | María López (4) |
| **Creado en** | 2026-06-17 19:54:44 |

#### Recursos del Pedido
| ID | Recurso | Tipo | Cantidad |
|:--:|---------|:----:|:--------:|
| 18 | Espectrofotómetro (3) | equipo | 2 |
| 19 | Microscopio (1) | equipo | 3 |
| 20 | Tubos de ensayo (7) | material | 18 |
| 21 | Etanol (14) | reactivo | 4 |
| 22 | Cloruro de sodio (11) | reactivo | 1 |
| 38 | Centrífuga (4) | equipo | 1 |
| 39 | Vasos de precipitado (9) | material | 10 |

#### Historial
| # | Fecha | Tipo | Descripción |
|:-:|:-----:|:----:|-------------|
| 32 | 17/06 19:54:44 | creacion | Pedido creado. Equipos: Espectrofotómetro 2, Microscopio 3. Materiales: Tubos ensayo 18. Reactivos: Etanol 4, Cloruro sodio 1 |
| 38 | 17/06 19:56:09 | cambio_estado | Pendiente → En Curso |
| 39 | 17/06 19:56:16 | cambio_estado | En Curso → Aceptado |
| 40 | 17/06 19:56:16 | cambio_estado | Pedido aprobado. Stock actualizado |
| 41 | 17/06 19:56:16 | creacion_tarea | 5 tareas de preparación generadas |
| 43 | 17/06 19:57:01 | cambio_estado_tarea | 5 tareas actualizadas a pendiente |

#### Movimientos de Stock
| # | Recurso | Edificio | Tipo | Cantidad |
|:-:|:-------:|:--------:|:----:|:--------:|
| 45 | Espectrofotómetro (3) | Gratuidad Univ. (2) | en_uso | 2 |
| 46 | Microscopio (1) | Gratuidad Univ. (2) | en_uso | 3 |
| 47 | Tubos de ensayo (7) | Malvinas Argentinas (1) | desecho | 18 |
| 48 | Etanol (14) | Malvinas Argentinas (1) | desecho | 4 |
| 49 | Cloruro de sodio (11) | Malvinas Argentinas (1) | desecho | 1 |
| 50 | Vasos de precipitado (9) | Malvinas Argentinas (1) | en_uso | 10 |

#### Tareas (pendientes)
| # | Descripción | Tipo |
|:-:|-------------|:----:|
| 24 | Recoger Espectrofotómetro (2 uds) de Sala Cultivo Celular (Grat. Univ.) | pre-clase |
| 25 | Recoger Microscopio (3 uds) de Sala Cultivo Celular (Grat. Univ.) | pre-clase |
| 26 | Recoger Tubos de ensayo (18 uds) del depósito de Malvinas Argentinas | pre-clase |
| 27 | Recoger Etanol (4 litros) del depósito de Malvinas Argentinas | pre-clase |
| 28 | Recoger Cloruro de sodio (1 kg) del depósito de Malvinas Argentinas | pre-clase |
| 29 | Devolver Espectrofotómetro (2 uds) a Sala Cultivo Celular (Grat. Univ.) | post-clase |
| 30 | Devolver Microscopio (3 uds) a Sala Cultivo Celular (Grat. Univ.) | post-clase |

#### Reservas
- **Laboratorio:** Unidad de Laboratorio (MA-007) — Mañana 19/06
- **Recurso:** Tubos de ensayo (18), Etanol (4), Cloruro de sodio (1) — Mañana 19/06
- **Equipo:** Microscopio #3, Microscopio #4, Microscopio #5, Espectrofotómetro #11, Espectrofotómetro #12 — Mañana 19/06

#### Historial de Equipos
- Equipo 13 (Centrífuga): uso en pedido 6, usos restantes: 3

---

### Pedido 7 — "Práctica de Química"
| Campo | Valor |
|-------|-------|
| **Docente** | Ana Martínez (4) |
| **Fecha** | 2026-06-19 |
| **Jornada** | Tarde |
| **Estado** | Aceptado |
| **Laboratorio** | Sala de Microscopía (IE 06) (2) |
| **Cant. Alumnos** | 18 |
| **Personal Mant.** | María López (4) |
| **Creado en** | 2026-06-17 19:55:44 |

#### Recursos del Pedido
| ID | Recurso | Tipo | Cantidad |
|:--:|---------|:----:|:--------:|
| 23 | Balanza analítica (2) | equipo | 2 |
| 24 | Tubos de ensayo (7) | material | 41 |
| 25 | Etanol (14) | reactivo | 3 |
| 26 | Vasos de precipitado (9) | material | 10 |
| 27 | Pipetas (6) | material | 16 |
| 40 | Centrífuga (4) | equipo | 1 |

#### Historial
| # | Fecha | Tipo | Descripción |
|:-:|:-----:|:----:|-------------|
| 33 | 17/06 19:55:44 | creacion | Pedido creado. Equipos: Balanza analítica 2. Materiales: Tubos ensayo 41, Vasos precipitado 10, Pipetas 16. Reactivos: Etanol 3 |
| 34 | 17/06 19:56:00 | cambio_estado | Pendiente → En Curso |
| 35 | 17/06 19:56:05 | cambio_estado | En Curso → Aceptado |
| 36 | 17/06 19:56:05 | cambio_estado | Pedido aprobado. Stock actualizado |
| 37 | 17/06 19:56:06 | creacion_tarea | 3 tareas de preparación generadas |
| 42 | 17/06 19:56:50 | cambio_estado_tarea | 3 tareas actualizadas a pendiente |

#### Movimientos de Stock
| # | Recurso | Edificio | Tipo | Cantidad |
|:-:|:-------:|:--------:|:----:|:--------:|
| 42 | Balanza analítica (2) | Malvinas Argentinas (1) | en_uso | 2 |
| 43 | Tubos de ensayo (7) | Malvinas Argentinas (1) | desecho | 41 |
| 44 | Etanol (14) | Malvinas Argentinas (1) | desecho | 3 |
| 51 | Pipetas (6) | Malvinas Argentinas (1) | en_uso | 16 |

#### Tareas (pendientes)
| # | Descripción | Tipo |
|:-:|-------------|:----:|
| 20 | Recoger Balanza analítica (2 uds) de Lab CC NN (IE 01) (Malvinas Argentinas) | pre-clase |
| 21 | Recoger Tubos de ensayo (41 uds) del depósito de Malvinas Argentinas | pre-clase |
| 22 | Recoger Etanol (3 litros) del depósito de Malvinas Argentinas | pre-clase |
| 31 | Recoger Vasos de precipitado (10 uds) del depósito de Malvinas Argentinas | pre-clase |
| 33 | Recoger Pipetas (16 uds) del depósito de Malvinas Argentinas | pre-clase |
| 23 | Devolver Balanza analítica (2 uds) a Lab CC NN (IE 01) (Malvinas Argentinas) | post-clase |
| 32 | Devolver Vasos de precipitado (10 uds) al depósito de Malvinas Argentinas | post-clase |
| 34 | Devolver Pipetas (16 uds) al depósito de Malvinas Argentinas | post-clase |

#### Reservas
- **Laboratorio:** Sala de Microscopía (IE 06) — Tarde 19/06
- **Recurso:** Tubos de ensayo (41), Etanol (3), Vasos de precipitado (10), Pipetas (16) — Tarde 19/06
- **Equipo:** Balanza analítica #7, Balanza analítica #8 — Tarde 19/06

#### Historial de Equipos
- Equipo 13 (Centrífuga): uso en pedido 7, usos restantes: 2

---

### Pedido 8 — "Práctica de Centrifugación"
| Campo | Valor |
|-------|-------|
| **Docente** | María García (2) |
| **Fecha** | 2026-06-18 |
| **Jornada** | Mañana |
| **Estado** | Aceptado |
| **Laboratorio** | Unidad de Laboratorio (MA-007) (3) |
| **Cant. Alumnos** | 15 |
| **Personal Mant.** | Laura Rodríguez (2) |
| **Creado en** | 2026-06-17 20:00:00 |

#### Recursos del Pedido
| ID | Recurso | Tipo | Cantidad |
|:--:|---------|:----:|:--------:|
| 28 | Centrífuga (4) | equipo | 1 |

#### Historial
| # | Fecha | Tipo | Descripción |
|:-:|:-----:|:----:|-------------|
| 44 | 17/06 20:00:00 | creacion | Pedido creado. Equipos: Centrífuga 1 |
| 52 | 17/06 20:00:00 | cambio_estado | Pendiente → En Curso |
| 53 | 17/06 20:02:00 | cambio_estado | En Curso → Aceptado |
| 54 | 17/06 20:02:00 | cambio_estado | Pedido aprobado. Stock actualizado |
| 55 | 17/06 20:02:02 | creacion_tarea | 2 tareas de preparación generadas |

#### Tareas (pendientes)
| # | Descripción | Tipo |
|:-:|-------------|:----:|
| 40 | Recoger Centrífuga (1 uds) de Unidad Lab (MA-007) (Malvinas Argentinas) | pre-clase |
| 41 | Devolver Centrífuga (1 uds) a Unidad Lab (MA-007) (Malvinas Argentinas) | post-clase |

#### Reservas
- **Laboratorio:** Unidad de Laboratorio (MA-007) — Mañana 18/06

---

### Pedido 9 — "Práctica de Centrifugación Avanzada"
| Campo | Valor |
|-------|-------|
| **Docente** | María García (2) |
| **Fecha** | 2026-06-22 |
| **Jornada** | Tarde |
| **Estado** | Aceptado |
| **Laboratorio** | Unidad de Laboratorio (MA-007) (3) |
| **Cant. Alumnos** | 12 |
| **Personal Mant.** | Pedro Fernández (3) |
| **Creado en** | 2026-06-17 20:00:01 |

#### Recursos del Pedido
| ID | Recurso | Tipo | Cantidad |
|:--:|---------|:----:|:--------:|
| 29 | Centrífuga (4) | equipo | 1 |

#### Historial
| # | Fecha | Tipo | Descripción |
|:-:|:-----:|:----:|-------------|
| 45 | 17/06 20:00:00 | creacion | Pedido creado. Equipos: Centrífuga 1 |
| 56 | 17/06 20:00:00 | cambio_estado | Pendiente → En Curso |
| 57 | 17/06 20:04:00 | cambio_estado | En Curso → Aceptado |
| 58 | 17/06 20:04:00 | cambio_estado | Pedido aprobado. Stock actualizado |
| 59 | 17/06 20:04:02 | creacion_tarea | 2 tareas de preparación generadas |

#### Tareas (pendientes)
| # | Descripción | Tipo |
|:-:|-------------|:----:|
| 42 | Recoger Centrífuga (1 uds) de Unidad Lab (MA-007) (Malvinas Argentinas) | pre-clase |
| 43 | Devolver Centrífuga (1 uds) a Unidad Lab (MA-007) (Malvinas Argentinas) | post-clase |

#### Reservas
- **Laboratorio:** Unidad de Laboratorio (MA-007) — Tarde 22/06

---

### Pedido 10 — "Práctica de Centrifugación - Grupo B"
| Campo | Valor |
|-------|-------|
| **Docente** | María García (2) |
| **Fecha** | 2026-06-18 |
| **Jornada** | Tarde |
| **Estado** | Aceptado |
| **Laboratorio** | Unidad de Laboratorio (MA-007) (3) |
| **Cant. Alumnos** | 10 |
| **Personal Mant.** | Laura Rodríguez (2) |
| **Creado en** | 2026-06-18 08:00:00 |

#### Recursos del Pedido
| ID | Recurso | Tipo | Cantidad |
|:--:|---------|:----:|:--------:|
| 41 | Centrífuga (4) | equipo | 1 |

#### Historial
| # | Fecha | Tipo | Descripción |
|:-:|:-----:|:----:|-------------|
| 60 | 18/06 08:00:00 | creacion | Pedido creado. Equipos: Centrífuga 1 |
| 61 | 18/06 08:01:00 | cambio_estado | Pendiente → En Curso |
| 62 | 18/06 08:02:00 | cambio_estado | En Curso → Aceptado |
| 63 | 18/06 08:02:00 | cambio_estado | Pedido aprobado. Stock actualizado |
| 64 | 18/06 08:02:02 | creacion_tarea | 2 tareas de preparación generadas |

#### Tareas (pendientes)
| # | Descripción | Tipo |
|:-:|-------------|:----:|
| 44 | Recoger Centrífuga (1 uds) de Unidad Lab (MA-007) (Malvinas Argentinas) | pre-clase |
| 45 | Devolver Centrífuga (1 uds) a Unidad Lab (MA-007) (Malvinas Argentinas) | post-clase |

#### Reservas
- **Laboratorio:** Unidad de Laboratorio (MA-007) — Tarde 18/06
- **Equipo:** Centrífuga #14 — Tarde 18/06

#### Historial de Equipos
- Equipo 14 (Centrífuga #14): uso en pedido 10, usos restantes: 7

---

### Pedido 11 — "Práctica de Centrifugación Avanzada - Grupo B"
| Campo | Valor |
|-------|-------|
| **Docente** | María García (2) |
| **Fecha** | 2026-06-19 |
| **Jornada** | Tarde |
| **Estado** | Aceptado |
| **Laboratorio** | Unidad de Laboratorio (MA-007) (3) |
| **Cant. Alumnos** | 8 |
| **Personal Mant.** | Pedro Fernández (3) |
| **Creado en** | 2026-06-19 14:00:00 |

#### Recursos del Pedido
| ID | Recurso | Tipo | Cantidad |
|:--:|---------|:----:|:--------:|
| 42 | Centrífuga (4) | equipo | 1 |

#### Historial
| # | Fecha | Tipo | Descripción |
|:-:|:-----:|:----:|-------------|
| 65 | 19/06 14:00:00 | creacion | Pedido creado. Equipos: Centrífuga 1 |
| 66 | 19/06 14:01:00 | cambio_estado | Pendiente → En Curso |
| 67 | 19/06 14:02:00 | cambio_estado | En Curso → Aceptado |
| 68 | 19/06 14:02:00 | cambio_estado | Pedido aprobado. Stock actualizado |
| 69 | 19/06 14:02:02 | creacion_tarea | 2 tareas de preparación generadas |

#### Tareas (pendientes)
| # | Descripción | Tipo |
|:-:|-------------|:----:|
| 46 | Recoger Centrífuga (1 uds) de Unidad Lab (MA-007) (Malvinas Argentinas) | pre-clase |
| 47 | Devolver Centrífuga (1 uds) a Unidad Lab (MA-007) (Malvinas Argentinas) | post-clase |

#### Reservas
- **Laboratorio:** Unidad de Laboratorio (MA-007) — Tarde 19/06
- **Equipo:** Centrífuga #15 — Tarde 19/06

#### Historial de Equipos
- Equipo 15 (Centrífuga #15): uso en pedido 11, usos restantes: 7

---

### Pedido 12 — "Práctica de Centrifugación - Grupo C"
| Campo | Valor |
|-------|-------|
| **Docente** | María García (2) |
| **Fecha** | 2026-06-23 |
| **Jornada** | Tarde |
| **Estado** | Aceptado |
| **Laboratorio** | Unidad de Laboratorio (MA-007) (3) |
| **Cant. Alumnos** | 8 |
| **Personal Mant.** | Laura Rodríguez (2) |
| **Creado en** | 2026-06-20 11:30:00 |

#### Recursos del Pedido
| ID | Recurso | Tipo | Cantidad |
|:--:|---------|:----:|:--------:|
| 43 | Centrífuga (4) | equipo | 1 |

#### Historial
| # | Fecha | Tipo | Descripción |
|:-:|:-----:|:----:|-------------|
| 70 | 20/06 11:30:00 | creacion | Pedido creado. Equipos: Centrífuga 1 |
| 71 | 20/06 11:31:00 | cambio_estado | Pendiente → En Curso |
| 72 | 20/06 11:32:00 | cambio_estado | En Curso → Aceptado |
| 73 | 20/06 11:32:00 | cambio_estado | Pedido aprobado. Stock actualizado |
| 74 | 20/06 11:32:02 | creacion_tarea | 2 tareas de preparación generadas |

#### Tareas (pendientes)
| # | Descripción | Tipo |
|:-:|-------------|:----:|
| 48 | Recoger Centrífuga (1 uds) de Unidad Lab (MA-007) (Malvinas Argentinas) | pre-clase |
| 49 | Devolver Centrífuga (1 uds) a Unidad Lab (MA-007) (Malvinas Argentinas) | post-clase |

#### Reservas
- **Laboratorio:** Unidad de Laboratorio (MA-007) — Tarde 23/06
- **Equipo:** Centrífuga #13 — Tarde 23/06

#### Historial de Equipos
- Equipo 13 (Centrífuga #13): uso en pedido 12, usos restantes: 1

---

## Historial de Equipos (31 registros)

### Ingresos (19 registros, ids 1–19)
Registro de ingreso para cada equipo (1–19) con estado inicial `disponible` y sus usos totales correspondientes.

### Uso en pedidos (11 registros)
| # | Equipo | Pedido | Usos Restantes | Detalle |
|:-:|:------:|:------:|:--------------:|---------|
| 20 | Centrífuga #13 | 1 | 7 | Uso post-clase |
| 21 | Espectrofotómetro #12 | 4 | 14 | Uso post-clase |
| 22 | Centrífuga #13 | 2 | 6 | Uso |
| 23 | Centrífuga #13 | 4 | 5 | Uso |
| 24 | Centrífuga #13 | 5 | 4 | Uso |
| 25 | Centrífuga #13 | 6 | 3 | Uso |
| 26 | Centrífuga #13 | 7 | 2 | Uso |
| 27 | Centrífuga #14 | 10 | 7 | Uso |
| 28 | Centrífuga #15 | 11 | 7 | Uso |
| 29 | Centrífuga #13 | 12 | 1 | Uso |

### Desperfectos (2 registros)
| # | Equipo | Pedido | Estado | Comentario |
|:-:|:------:|:------:|:------:|------------|
| 30 | Centrífuga #14 | — | fuera_servicio | Equipo fuera de servicio |
| 31 | Centrífuga #15 | — | fuera_servicio | Equipo fuera de servicio |

---

## Resumen de Estados de Pedidos

| Pedido | Actividad | Fecha | Estado | Docente |
|:------:|-----------|:-----:|:------:|---------|
| 1 | Practicas de biologia | 17/06 Tarde | Aceptado | Juan Pérez |
| 2 | Práctica de Química Inorgánica | 20/06 Tarde | Aceptado | Juan Pérez |
| 3 | Practicas de fisica | 17/06 Noche | **Rechazado** | Carlos López |
| 4 | Practicas de fisica | 17/06 Noche | Aceptado | Carlos López |
| 5 | Practica de quimica organica | 18/06 Tarde | Aceptado | Carlos López |
| 6 | Practicas de Microbiologia | 19/06 Mañana | Aceptado | Roberto Sánchez |
| 7 | Práctica de Química | 19/06 Tarde | Aceptado | Ana Martínez |
| 8 | Práctica de Centrifugación | 18/06 Mañana | Aceptado | María García |
| 9 | Práctica de Centrifugación Avanzada | 22/06 Tarde | Aceptado | María García |
| 10 | Práctica de Centrifugación - Grupo B | 18/06 Tarde | Aceptado | María García |
| 11 | Práctica de Centrifugación Avanzada - Grupo B | 19/06 Tarde | Aceptado | María García |
| 12 | Práctica de Centrifugación - Grupo C | 23/06 Tarde | Aceptado | María García |

---

## Conflictos y Casos de Prueba Notables

1. **Pedido 3 rechazado** por capacidad insuficiente del laboratorio (24 alumnos en lab con capacidad 20)
2. **Centrífuga #13** con usos restantes decrecientes (10 → 1) a través de múltiples pedidos
3. **Centrífugas #14 y #15** se usan en pedidos 10 y 11 respectivamente, pasan a `fuera_servicio` tras su uso
4. **Espectrofotómetro** en pedidos 4 y 6
5. **Stock agotado:** Microscopio en Gratuidad Universitaria = 0
6. **Pedidos 8-12** son casos de solo centrífuga para probar disponibilidad y solapamiento de equipos
7. **Pedidos 8 y 10** el mismo día (18/06) en distintas jornadas (Mañana vs Tarde) en el mismo laboratorio (Lab 3)
8. **Pedidos 5 y 10** el mismo día (18/06 Tarde) en distintos laboratorios (Lab 1 vs Lab 3)

---

## Correcciones Aplicadas a `seed.ts`

A continuación se detallan los problemas encontrados y las correcciones realizadas en el archivo `seed.ts`:

### 1. Secuencias de IDs corregidas

| Secuencia | Valor anterior | Valor corregido |
|-----------|:--------------:|:---------------:|
| `pedido_id_seq` | 9 | **12** |
| `tarea_id_seq` | 39 | **49** |
| `pedido_recurso_id_seq` | 40 | **43** |
| `reserva_equipo_id_seq` | 15 | **25** |
| `reserva_recurso_id_seq` | 16 | **21** |
| `reserva_laboratorio_id_seq` | 8 | **11** |
| `historial_pedido_id_seq` | 45 | **74** |
| `movimiento_stock_id_seq` | 51 | **53** |
| `stock_id_seq` | 21 | **23** |
| `historial_equipos_id_seq` | 29 | **31** |

### 2. Stock faltante agregado en Edificio Gratuidad Universitaria

| ID | Recurso | Edificio | Cantidad Actual |
|:--:|:-------:|:--------:|:---------------:|
| 22 | Hidróxido de sodio (13) | Gratuidad Univ. (2) | 0 |
| 23 | Ácido sulfúrico (12) | Gratuidad Univ. (2) | 0 |

Además se agregaron los movimientos de ingreso correspondientes (IDs 52 y 53) para balancear los desechos existentes.

### 3. Pedidos 10 y 11 — `pedido_recurso` agregados

| PR ID | Pedido | Recurso | Cantidad |
|:-----:|:------:|:-------:|:--------:|
| 41 | 10 | Centrífuga (4) | 1 |
| 42 | 11 | Centrífuga (4) | 1 |

### 4. Recursos extras — Historial y reservas agregados

Se agregaron 6 entradas en `historial_pedido` (IDs 46–51) con tipo `cambio_recursos` y sus correspondientes reservas:

**Reservas de equipo agregadas (IDs 16–22):**
| ID | Pedido | Equipo | Fecha |
|:--:|:------:|:------:|:-----:|
| 16 | 1 | Microscopio #5 | 17/06 Tarde |
| 17 | 1 | Microscopio #6 | 17/06 Tarde |
| 18 | 2 | Centrífuga #13 | 20/06 Tarde |
| 19 | 4 | Centrífuga #13 | 17/06 Noche |
| 20 | 5 | Centrífuga #13 | 18/06 Tarde |
| 21 | 6 | Centrífuga #13 | 19/06 Mañana |
| 22 | 7 | Centrífuga #13 | 19/06 Tarde |

**Reservas de recurso agregadas (IDs 17–21):**
| ID | Pedido | Recurso | Cantidad | Fecha |
|:--:|:------:|:-------:|:--------:|:-----:|
| 17 | 1 | Tubos de ensayo (7) | 10 | 17/06 Tarde |
| 18 | 1 | Hidróxido de sodio (13) | 1 | 17/06 Tarde |
| 19 | 2 | Pipetas (6) | 20 | 20/06 Tarde |
| 20 | 2 | Ácido sulfúrico (12) | 2.5 | 20/06 Tarde |
| 21 | 6 | Vasos de precipitado (9) | 10 | 19/06 Mañana |

### 5. Historial del Pedido 2 — Cuenta de tareas corregida

El historial #8 ahora dice: *"3 tareas de preparación generadas automáticamente"* (antes decía 2), reflejando correctamente las 3 tareas pre-clase (Microscopio, NaOH, Agua destilada).

### 6. Pedidos 10 y 11 — Reservas de laboratorio agregadas

| ReservaLab ID | Pedido | Laboratorio | Fecha |
|:-------------:|:------:|:-----------:|:-----:|
| 9 | 10 | Unidad Lab (MA-007) | 18/06 Tarde |
| 10 | 11 | Unidad Lab (MA-007) | 19/06 Tarde |

### 7. Espectrofotómetro — Requiere Preparación corregido

Corregido el campo `Requiere Preparación` del **Espectrofotómetro** (recurso 3) de `Sí` a `No` en la tabla de recursos, ya que los equipos no requieren preparación.

### 8. Historial de pedidos completado para pedidos 8–11

Se agregaron entradas faltantes de `historial_pedido` para los pedidos 8–11 (IDs 52–69), incluyendo cambio de estado a En Curso, Aceptado y creación de tareas.

### 9. Reservas de equipo para pedidos 10 y 11

Se agregaron `reserva_equipo` para los pedidos 10 y 11 (IDs 23 y 24), asignando Centrífuga #14 al pedido 10 y Centrífuga #15 al pedido 11.

### 10. Centrífugas 14 y 15 — Flujo completo

Las centrífugas **#14** y **#15** ahora tienen el flujo completo:

1. **Ingreso** como `disponible` (historial IDs 18, 19)
2. **Uso** en pedidos 10 y 11 respectivamente (historial IDs 27, 28), usos restantes: 7
3. **Fuera de servicio** tras su uso, sin pedidoId asociado (historial IDs 30, 31)

**Cambios en seed.ts:**
- Equipos 14 y 15: estado `'disponible'`, `usosRestantes`: 7
- `reserva_equipo`: agregadas IDs 23 (pedido 10, equipo 14) y 24 (pedido 11, equipo 15)
- `historial_equipos`: agregados IDs 27 (uso pedido 10), 28 (uso pedido 11), 30 y 31 (fuera_servicio)
- `historial_pedido`: agregados IDs 52–69 para pedidos 8–11
- Secuencias actualizadas: `historial_equipos_id_seq`: 31, `historial_pedido_id_seq`: 69, `reserva_equipo_id_seq`: 24

### 11. Conflictos de laboratorio resueltos — Pedidos 9 y 12

Se detectaron dos conflictos de reserva de laboratorio donde dos pedidos `Aceptado` compartían el mismo laboratorio, fecha y jornada:

| Pedidos | Laboratorio | Fecha original | Jornada | Problema |
|:-------:|:-----------:|:--------------:|:-------:|:---------|
| 9 y 10 | Lab 3 (MA-007) | 18/06 | Tarde | Misma fecha y jornada |
| 2 y 12 | Lab 3 (MA-007) | 20/06 | Tarde | Misma fecha y jornada |

**Solución:**
- **Pedido 9** ("Práctica de Centrifugación Avanzada"): fecha cambiada de `18/06` → `22/06` (lunes). Actualizada su `reserva_laboratorio`.
- **Pedido 12** ("Práctica de Centrifugación - Grupo C"): fecha cambiada de `20/06` → `23/06` (martes). Actualizadas su `reserva_laboratorio` y `reserva_equipo` (Centrífuga #13).

**Notas actualizadas en Conflictos:**
- Nota 7: ahora refiere a **Pedidos 8 y 10** (Mañana vs Tarde, 18/06, Lab 3)
- Nota 8: **Pedidos 5 y 10** (18/06 Tarde, Lab 1 vs Lab 3) — sin cambios

### 12. Pedido 12 — Último uso de Centrífuga #13

Se creó el pedido 12 para asignar el último uso de la Centrífuga #13 que estaba huérfano:

- **Pedido 12:** "Práctica de Centrifugación - Grupo C", 20/06 Tarde, María García, Lab 3
- `pedido_recurso` ID 43 (Centrífuga, cantidad 1)
- `historial_pedido` IDs 70–74 (creacion → En Curso → Aceptado → tareas)
- `reserva_laboratorio` ID 11 (Lab 3, Tarde 20/06)
- `reserva_equipo` ID 25 (Centrífuga #13, Tarde 20/06)
- `historial_equipos` ID 29: pedidoId corregido de NULL → 12
- Tareas IDs 48 (pre-clase), 49 (post-clase)
- Secuencias actualizadas: `pedido_id_seq`: 12, `pedido_recurso_id_seq`: 43, `reserva_equipo_id_seq`: 25, `reserva_laboratorio_id_seq`: 11, `historial_pedido_id_seq`: 74, `tarea_id_seq`: 49

---

> Todos estos cambios fueron aplicados directamente en `backend/seed.ts` y el archivo compila correctamente. Los datos en esta documentación reflejan el estado corregido.
