# 📊 DER - Sistema de Gestión de Laboratorios (Enfoque Profesional)

## 🧠 Descripción General

Este modelo entidad-relación (DER) representa una base de datos para gestionar:

- Pedidos de uso de laboratorios
- Asignación de recursos (equipos, materiales, reactivos)
- Reservas reales
- Tareas de preparación
- Historial de cambios
- Control de stock

El diseño está normalizado (3FN) y orientado a prácticas del mundo laboral.

---

# 🧾 Entidades Principales

## 📌 Pedido

Representa la solicitud de un docente.

| Campo | Tipo | Descripción |
|------|------|------------|
| id | PK | Identificador único |
| fecha | date | Fecha del pedido |
| jornada | varchar | Mañana / Tarde / Noche |
| estado | varchar | Pendiente / Aceptado / Rechazado / En curso |
| actividad | varchar | Descripción |
| cantidad_alumnos | int | Cantidad de alumnos |
| comentarios | varchar | Observaciones |
| docente_id | FK | Relación con Docente |
| laboratorio_id | FK | Asignado al realizar el pedido, pero puede cambiar al aprobarse |
| creado_en | datetime | Fecha de creación |

---

## 👨‍🏫 Docente

| Campo | Tipo |
|------|------|
| id | PK |
| nombre | varchar |

---

## 🏫 Laboratorio

| Campo | Tipo |
|------|------|
| id | PK |
| nombre | varchar |
| capacidad | int |
| edificio_id | FK |

---

## 🏢 Edificio

| Campo | Tipo |
|------|------|
| id | PK |
| nombre | varchar |
| ubicacion | varchar |

---

# 🔧 Recursos 

## 📦 TipoRecurso

Tabla de catálogo de tipos.

| Campo | Tipo |
|------|------|
| id | PK |
| nombre | varchar (equipo / material / reactivo) |

---

## 📦 Recurso (Catálogo)

Define el tipo de recurso, no instancias.

| Campo | Tipo |
|------|------|
| id | PK |
| nombre | varchar |
| tipo_id | FK |
| edificio_id | FK |
| requiere_preparacion | boolean |
| unidad | varchar |

---

## 🔧 Equipo (Instancia física)

Representa cada equipo real.

| Campo | Tipo |
|------|------|
| id | PK |
| recurso_id | FK |
| estado | varchar (disponible / mantenimiento / fuera_servicio) |
| laboratorio_id | FK |
| es_movible | boolean |

---

# 🔗 Relación Pedido - Recursos

## 📄 PedidoRecurso

Recursos solicitados en un pedido.

| Campo | Tipo |
|------|------|
| id | PK |
| pedido_id | FK |
| recurso_id | FK |
| cantidad | int |

---

# 📅 Reservas

## 🏫 ReservaLaboratorio

Reserva del laboratorio.

| Campo | Tipo |
|------|------|
| id | PK |
| pedido_id | FK |
| laboratorio_id | FK |
| fecha | date |
| hora_inicio | time |
| hora_fin | time |

---

## 📦 ReservaRecurso

Asignación de recursos (materiales/reactivos) reservados.

| Campo | Tipo |
|------|------|
| id | PK |
| pedido_id | FK |
| recurso_id | FK |
| cantidad | int |

---

## ⚙️ ReservaEquipo

Asignación de equipos físicos.

| Campo | Tipo |
|------|------|
| id | PK |
| pedido_id | FK |
| equipo_id | FK |

---

# 📊 Stock 

## 📦 Stock

Cantidad actual disponible.

| Campo | Tipo |
|------|------|
| recurso_id | PK, FK |
| cantidad_actual | int |

---

## 📉 MovimientoStock

Historial de movimientos.

| Campo | Tipo |
|------|------|
| id | PK |
| recurso_id | FK |
| tipo | varchar (ingreso / uso / descarte) |
| cantidad | int |
| fecha | datetime |

---

# ✅ Tareas

## 📝 Tarea

Checklist de preparación.

| Campo | Tipo |
|------|------|
| id | PK |
| pedido_id | FK |
| descripcion | varchar |
| estado | varchar (pendiente / completada) |

---

# 🕓 Historial

## 📜 HistorialPedido

Registro de cambios.

| Campo | Tipo |
|------|------|
| id | PK |
| pedido_id | FK |
| fecha | datetime |
| tipo_cambio | varchar |
| descripcion | varchar |

---

# 🔗 Relaciones

- Docente 1 ─── N Pedido  
- Pedido 1 ─── N PedidoRecurso  
- Recurso 1 ─── N PedidoRecurso  
- Recurso 1 ─── N ReservaRecurso  
- TipoRecurso 1 ─── N Recurso  
- Recurso 1 ─── N Equipo  
- Pedido 1 ─── 1 ReservaLaboratorio  
- Pedido 1 ─── N ReservaRecurso  
- Pedido 1 ─── N ReservaEquipo  
- Pedido 1 ─── N Tarea  
- Pedido 1 ─── N HistorialPedido  
- Laboratorio N ─── 1 Edificio  
- Equipo N ─── 1 Laboratorio  

---

# 🧩 Modelo para dbdiagram.io

```sql
Table TipoRecurso {
  id int [pk]
  nombre varchar
}

Table Recurso {
  id int [pk]
  nombre varchar
  tipo_id int
  edificio_id int
  requiere_preparacion boolean
  unidad varchar
}

Table Equipo {
  id int [pk]
  recurso_id int
  estado varchar
  laboratorio_id int
  es_movible boolean
}

Table Docente {
  id int [pk]
  nombre varchar
}

Table Edificio {
  id int [pk]
  nombre varchar
  ubicacion varchar
}

Table Laboratorio {
  id int [pk]
  nombre varchar
  capacidad int
  edificio_id int
}

Table Pedido {
  id int [pk]
  fecha date
  jornada varchar
  estado varchar
  actividad varchar
  cantidad_alumnos int
  comentarios varchar
  docente_id int
  laboratorio_id int
  creado_en datetime
}

Table PedidoRecurso {
  id int [pk]
  pedido_id int
  recurso_id int
  cantidad int
}

Table ReservaLaboratorio {
  id int [pk]
  pedido_id int
  laboratorio_id int
  fecha date
  hora_inicio time
  hora_fin time
}

Table ReservaRecurso {
  id int [pk]
  pedido_id int
  recurso_id int
  cantidad int
}

Table ReservaEquipo {
  id int [pk]
  pedido_id int
  equipo_id int
}

Table Stock {
  recurso_id int [pk]
  cantidad_actual int
}

Table MovimientoStock {
  id int [pk]
  recurso_id int
  tipo varchar
  cantidad int
  fecha datetime
}

Table Tarea {
  id int [pk]
  pedido_id int
  descripcion varchar
  estado varchar
}

Table HistorialPedido {
  id int [pk]
  pedido_id int
  fecha datetime
  tipo_cambio varchar
  descripcion varchar
}

Ref: Recurso.tipo_id > TipoRecurso.id
Ref: Equipo.recurso_id > Recurso.id
Ref: Equipo.laboratorio_id > Laboratorio.id
Ref: Laboratorio.edificio_id > Edificio.id
Ref: Pedido.docente_id > Docente.id
Ref: Pedido.laboratorio_id > Laboratorio.id
Ref: PedidoRecurso.pedido_id > Pedido.id
Ref: PedidoRecurso.recurso_id > Recurso.id
Ref: ReservaLaboratorio.pedido_id > Pedido.id
Ref: ReservaLaboratorio.laboratorio_id > Laboratorio.id
Ref: ReservaRecurso.pedido_id > Pedido.id
Ref: ReservaRecurso.recurso_id > Recurso.id
Ref: ReservaEquipo.pedido_id > Pedido.id
Ref: ReservaEquipo.equipo_id > Equipo.id
Ref: Stock.recurso_id > Recurso.id
Ref: MovimientoStock.recurso_id > Recurso.id
Ref: Tarea.pedido_id > Pedido.id
Ref: HistorialPedido.pedido_id > Pedido.id