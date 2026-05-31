# Plan: Mover `edificioId` de Recurso a Stock

## Problema

Actualmente el edificio se asocia al `Recurso` (`recurso.edificioId`). Esto limita el modelo porque:
- Un recurso solo puede "pertenecer" a un único edificio
- El stock no tiene noción de edificio, es global por recurso
- Para consultar stock por edificio hay que hacer joins anidados (`Stock → Recurso → Edificio`)

## Solución

Mover `edificioId` de `Recurso` a `Stock`, cambiando la cardinalidad a `Stock M:1 Recurso` con unique constraint en `(recursoId, edificioId)`. Esto permite tener stock de un mismo recurso en múltiples edificios.

```
ANTES:                              DESPUÉS:
Recurso                             Recurso
├── id                              ├── id
├── nombre                          ├── nombre
├── tipoId                          ├── tipoId
├── edificioId (FK → Edificio)      ├── (sin edificioId)
├── requierePreparacion             ├── requierePreparacion
├── unidad                          ├── unidad
└── esReutilizable                  └── esReutilizable

Stock                               Stock
├── id                              ├── id
├── recursoId (FK, 1:1 → Recurso)   ├── recursoId (FK, M:1 → Recurso)
├── cantidadActual                  ├── edificioId (FK → Edificio) ← NUEVO
└── deletedAt                       ├── cantidadActual
                                    └── deletedAt
                                    UNIQUE (recursoId, edificioId)

MovimientoStock                     MovimientoStock
├── id                              ├── id
├── recursoId (FK → Recurso)        ├── recursoId (FK → Recurso)
├── tipo                            ├── edificioId (FK → Edificio) ← NUEVO
├── cantidad                        ├── tipo
└── fecha                           ├── cantidad
                                    └── fecha
```

---

## Archivos a modificar

### Backend (18 archivos)

---

#### 1. `backend/src/modules/recurso/recurso.entity.ts`

Eliminar:
```diff
- @Column({ nullable: true })
- edificioId?: number;
-
- @ManyToOne(() => Edificio, (edificio) => edificio.recursos)
- @JoinColumn({ name: 'edificioId' })
- edificio!: Edificio;
```

Eliminar import de `Edificio`.

---

#### 2. `backend/src/modules/edificio/edificio.entity.ts`

Eliminar reverse relation:
```diff
- @OneToMany(() => Recurso, (recurso) => recurso.edificio)
- recursos!: Recurso[];
```

---

#### 3. `backend/src/modules/stock/stock.entity.ts`

Cambiar cardinalidad y agregar edificio:
```diff
- @OneToOne(() => Recurso, { onDelete: 'CASCADE' })
+ @ManyToOne(() => Recurso, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'recursoId' })
  recurso!: Recurso;

+ @Column()
+ edificioId!: number;
+
+ @ManyToOne(() => Edificio)
+ @JoinColumn({ name: 'edificioId' })
+ edificio!: Edificio;
```

Agregar import de `Edificio`.

---

#### 4. `backend/src/modules/stock/movimiento-stock.entity.ts`

```diff
+ @Column({ nullable: true })
+ edificioId?: number;
+
+ @ManyToOne(() => Edificio, { nullable: true })
+ @JoinColumn({ name: 'edificioId' })
+ edificio?: Edificio;
```

Agregar import de `Edificio`.

---

#### 5. `backend/src/modules/recurso/dto/recurso.dto.ts`

```diff
- @IsOptional()
- @IsNumber()
- edificioId?: number;
```

Eliminar de `CreateRecursoDto` y `UpdateRecursoDto`.

---

#### 6. `backend/src/modules/stock/dto/stock.dto.ts`

**`CreateMovimientoStockDto`:**
```diff
+ @ApiPropertyOptional({ description: 'ID del edificio', example: 1 })
+ @IsOptional()
+ @IsNumber()
+ edificioId?: number;
```

**`StockResponseDto`:**
```diff
-   edificio?: { id: number; nombre: string };
+ edificio?: { id: number; nombre: string };
```
Mover `edificio` del nested `recurso` al nivel raíz del DTO.

**`MovimientoResponseDto`:**
```diff
+ @ApiPropertyOptional({ description: 'ID del edificio' })
+ edificioId?: number;
```

---

#### 7. `backend/src/modules/recurso/recurso.service.ts`

```diff
- relations: ['tipo', 'edificio'],
+ relations: ['tipo'],
```

Eliminar `'edificio'` de relations en `findAll()`, `findOne()`, `getAgrupadosPorTipo()`.

```diff
- return recursos.map(r => this.excludeKeys(r, ['tipoId', 'edificioId']));
+ return recursos.map(r => this.excludeKeys(r, ['tipoId']));
```

Eliminar `'edificioId'` de `excludeKeys()` en todos los métodos.

Eliminar import de `Edificio`.

---

#### 8. `backend/src/modules/stock/stock.service.ts`

**`findAll()`:**
```diff
- relations: ['recurso', 'recurso.tipo', 'recurso.edificio'],
+ relations: ['recurso', 'recurso.tipo', 'edificio'],
```

**`findByRecursoId(recursoId, edificioId?)`:**
Cambiar de `findOne` a `find`. Si `edificioId` está presente, filtrar por `(recursoId, edificioId)`. Si no, devolver todos los stock de ese recurso.
```diff
- async findByRecursoId(recursoId: number): Promise<Stock | null> {
-   return this.stockRepository.findOne({
-     where: { recursoId },
-     relations: ['recurso', 'recurso.tipo'],
-   });
- }
+ async findByRecursoId(recursoId: number, edificioId?: number): Promise<Stock[]> {
+   const where: any = { recursoId };
+   if (edificioId !== undefined) {
+     where.edificioId = edificioId;
+   }
+   return this.stockRepository.find({
+     where,
+     relations: ['recurso', 'recurso.tipo', 'edificio'],
+   });
+ }
```

**`getCantidadDisponible(recursoId, edificioId?)`:**
Si `edificioId` está presente, devolver stock de ese edificio. Si no, sumar entre todos los edificios.
```diff
- async getCantidadDisponible(recursoId: number): Promise<number> {
-   const stock = await this.findByRecursoId(recursoId);
-   return stock?.cantidadActual ?? 0;
- }
+ async getCantidadDisponible(recursoId: number, edificioId?: number): Promise<number> {
+   const stocks = await this.findByRecursoId(recursoId, edificioId);
+   return stocks.reduce((sum, s) => sum + s.cantidadActual, 0);
+ }
```

**`createMovimiento(dto)`:**
- Aceptar `edificioId` del DTO
- Buscar stock por `(recursoId, edificioId)` — si no existe, crearlo
- Guardar `edificioId` en el movimiento
```diff
- let stock = await this.findByRecursoId(dto.recursoId);
+ const stocks = await this.findByRecursoId(dto.recursoId, dto.edificioId);
+ let stock = stocks.length > 0 ? stocks[0] : null;
  if (!stock) {
-   stock = this.stockRepository.create({ recursoId: dto.recursoId, cantidadActual: 0 });
+   stock = this.stockRepository.create({ recursoId: dto.recursoId, edificioId: dto.edificioId, cantidadActual: 0 });
    await this.stockRepository.save(stock);
  }
```
```diff
  const movimiento = this.movimientoStockRepository.create({
    recursoId: dto.recursoId,
    cantidad: dto.cantidad,
    tipo: tipoEnum,
+   edificioId: dto.edificioId,
  });
```

**`getStockConDetalles(recursoId)`:**
```diff
- const stock = await this.stockRepository.findOne({
-   where: { recursoId },
-   relations: ['recurso', 'recurso.tipo'],
- });
+ const stock = await this.stockRepository.find({
+   where: { recursoId },
+   relations: ['recurso', 'recurso.tipo', 'edificio'],
+ });
```

**`getStockWithRelations()`:**
```diff
- relations: ['recurso', 'recurso.tipo', 'recurso.edificio'],
+ relations: ['recurso', 'recurso.tipo', 'edificio'],
```
```diff
- edificio: s.recurso.edificio ? { id: s.recurso.edificio.id, nombre: s.recurso.edificio.nombre } : undefined,
+ edificio: s.edificio ? { id: s.edificio.id, nombre: s.edificio.nombre } : undefined,
```

**`getEstadisticasPorRecursoEdificio()`:**
Cambiar query para usar `ms.edificioId` directamente en vez de join con `Recurso.edificioId`.
```diff
- .innerJoin(Recurso, 'r', 'r.id = ms.recursoId')
- .leftJoin(Edificio, 'e', 'e.id = r.edificioId')
+ .innerJoin(Recurso, 'r', 'r.id = ms.recursoId')
+ .leftJoin(Edificio, 'e', 'e.id = ms.edificioId')
```

**`getHistorial(recursoId)`:** Sin cambios (sigue filtrando por `recursoId`). Opcional: agregar filtro por `edificioId`.

**`findByTipo(tipo)`:** Sin cambios estructurales. Opcional: eager-load `edificio`.

**`getAgrupadosPorTipo()`:** Sin cambios.

---

#### 9. `backend/src/modules/equipo/equipo.service.ts`

**Inyectar `StockRepository`:**
```diff
  constructor(
    @InjectRepository(Equipo)
    private equipoRepository: Repository<Equipo>,
    @InjectRepository(Laboratorio)
    private laboratorioRepository: Repository<Laboratorio>,
+   @InjectRepository(Stock)
+   private stockRepository: Repository<Stock>,
  ) {}
```

**`findByEdificio(edificioId, incluirMovibles)`:**
```diff
- const equipoEdificioId = eq.recurso?.edificioId;
- return equipoEdificioId === edificioId;
+ // Verificar si hay stock de este recurso en el edificio
+ const stocks = await this.stockRepository.find({
+   where: { recursoId: eq.recursoId, edificioId }
+ });
+ const tieneStock = stocks.length > 0 && stocks.some(s => s.cantidadActual > 0);
+ return tieneStock;
```

**`verificarDisponibilidadPorEdificio(laboratorioId, recursoId, cantidadSolicitada)`:**
```diff
- const equipos = await this.equipoRepository.find({
-   where: { recursoId },
-   relations: ['recurso', 'recurso.edificio'],
- });
+ const equipos = await this.equipoRepository.find({
+   where: { recursoId },
+   relations: ['recurso'],
+ });
```
```diff
- const equiposEnEdificio = equiposDisponibles.filter(
-   e => e.recurso?.edificioId === laboratorio.edificioId || e.esMovible
- );
+ const stocksEnEdificio = await this.stockRepository.find({
+   where: { recursoId, edificioId: laboratorio.edificioId }
+ });
+ const tieneStockEnEdificio = stocksEnEdificio.some(s => s.cantidadActual > 0);
+ const equiposEnEdificio = equiposDisponibles.filter(
+   e => tieneStockEnEdificio || e.esMovible
+ );
```

**`getDetallado()`:**
```diff
- relations: ['recurso', 'recurso.tipo', 'laboratorio', 'laboratorio.edificio'],
+ relations: ['recurso', 'recurso.tipo', 'laboratorio', 'laboratorio.edificio'],
```
Sin cambios aquí (sigue siendo válido, solo se elimina `recurso.edificio` que no se usaba).

---

#### 10. `backend/src/modules/pedido/pedido.service.ts`

**`updateCantidadRecurso(id, recursoId, cantidad, evaluador)`:**
```diff
- const stockDisponible = await this.stockService.getCantidadDisponible(recursoId);
+ const pedido = await this.findOne(id);
+ const stockDisponible = await this.stockService.getCantidadDisponible(
+   recursoId,
+   pedido?.laboratorio?.edificioId
+ );
```

**`aprobar(id, personalMantenimientoId?)`:**
En el loop de creación de movimientos, pasar `edificioId` del laboratorio del pedido:
```diff
+ const pedido = await this.findOne(id);
+ const edificioId = pedido?.laboratorio?.edificioId;
```
```diff
  await this.stockService.createMovimiento({
    recursoId: mov.recursoId,
    cantidad: mov.cantidad,
    tipo: mov.tipo as ...,
+   edificioId,
  });
```

**`getRecursosConStock(pedidoId)`:**
```diff
- const stockActual = await this.stockService.getCantidadDisponible(pr.recursoId);
+ const pedido = await this.findOne(pedidoId);
+ const stockActual = await this.stockService.getCantidadDisponible(
+   pr.recursoId,
+   pedido?.laboratorio?.edificioId
+ );
```

**`getStockRecursos(pedidoId)`:**
```diff
  const stocks = await this.stockRepository.find();
  const stockMap = new Map(stocks.map(s => [s.recursoId, s.cantidadActual]));
```
Cambiar lógica: ahora `stocks` puede tener múltiples entradas por `recursoId`. Sumar `cantidadActual` por `recursoId`.
```diff
+ const stocks = await this.stockRepository.find();
+ const stockMap = new Map<number, number>();
+ for (const s of stocks) {
+   stockMap.set(s.recursoId, (stockMap.get(s.recursoId) || 0) + s.cantidadActual);
+ }
```

---

#### 11. `backend/src/modules/reserva/reserva.service.ts`

**`getMaterialesDisponibles()` y `getReactivosDisponibles()`:**
```diff
  const stocks = await this.stockRepository.find();
  const stockPorRecurso = new Map<number, number>();
  for (const s of stocks) {
-   stockPorRecurso.set(s.recursoId, s.cantidadActual);
+   stockPorRecurso.set(s.recursoId, (stockPorRecurso.get(s.recursoId) || 0) + s.cantidadActual);
  }
```
Sumar `cantidadActual` por `recursoId` entre todos los edificios.

---

#### 12. `backend/src/modules/stock/middlewares/stock.middleware.ts`

**`ValidateStockRecursoMiddleware`:**
```diff
- const stock = await this.stockRepository.findOneBy({ recursoId: Number(recursoId) });
+ const edificioId = req.body.edificioId;
+ const where: any = { recursoId: Number(recursoId) };
+ if (edificioId) where.edificioId = Number(edificioId);
+ const stock = await this.stockRepository.findOneBy(where);
```

**`ValidateStockSuficienteMiddleware`:**
```diff
- const stock = await this.stockRepository.findOneBy({ recursoId: Number(recursoId) });
+ const edificioId = req.body.edificioId;
+ const where: any = { recursoId: Number(recursoId) };
+ if (edificioId) where.edificioId = Number(edificioId);
+ const stock = await this.stockRepository.findOneBy(where);
```

**`ValidateStockExistsMiddleware`:**
```diff
- const stock = await this.stockRepository.findOneBy({ recursoId: numericId });
+ // GET /stock/:recursoId ahora devuelve array, validar que exista al menos uno
+ const stocks = await this.stockRepository.findBy({ recursoId: numericId });
+ if (stocks.length === 0) {
    throw new NotFoundException('Stock no encontrado para este recurso');
  }
```

---

#### 13. `backend/src/modules/recurso/recurso.module.ts`

```diff
- imports: [TypeOrmModule.forFeature([Recurso, TipoRecurso, Edificio])],
+ imports: [TypeOrmModule.forFeature([Recurso, TipoRecurso])],
```
```diff
- providers: [
-   RecursoService,
-   RecursosExistsMiddleware,
-   RecursoTipoIdMiddleware,
-   RecursoEdificioIdMiddleware,  // ← ELIMINAR
- ],
+ providers: [
+   RecursoService,
+   RecursosExistsMiddleware,
+   RecursoTipoIdMiddleware,
+ ],
```
```diff
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(RecursoTipoIdMiddleware)
      .forRoutes(
        { path: 'recursos', method: RequestMethod.POST },
        { path: 'recursos/:id', method: RequestMethod.PUT },
      )
-     .apply(RecursoEdificioIdMiddleware)   // ← ELIMINAR
-     .forRoutes(
-       { path: 'recursos', method: RequestMethod.POST },
-       { path: 'recursos/:id', method: RequestMethod.PUT },
-     )
      .apply(RecursosExistsMiddleware)
      ...
  }
```

Eliminar import de `Edificio` y `RecursoEdificioIdMiddleware`.

---

#### 14. `backend/src/modules/stock/stock.module.ts`

Sin cambios estructurales. Verificar que `Edificio` siga en `TypeOrmModule.forFeature()` (ya está incluido). Verificar que los middlewares sigan siendo válidos.

---

#### 15. `backend/src/modules/recurso/recurso.controller.ts`

Actualizar ejemplos Swagger:

```diff
  @ApiResponse({
    schema: {
      example: {
        id: 1,
        nombre: 'Balanza Analítica',
        tipo: { id: 1, nombre: 'equipo' },
-       edificio: { id: 1, nombre: 'Edificio de Ciencias', ubicacion: 'Campus Principal' }
      }
    }
  })
```

```diff
  @ApiBody({
    schema: {
      example: {
        nombre: 'Balanza Analítica',
        tipoId: 1,
-       edificioId: 1
      }
    }
  })
```

Aplicar a todos los endpoints: `findAll()`, `findOne()`, `create()`, `update()`, `getAgrupadosPorTipo()`.

---

#### 16. `backend/src/modules/stock/stock.controller.ts`

Actualizar ejemplos Swagger:

```diff
  @ApiResponse({
    example: [{
      recursoId: 1,
      cantidadActual: 50,
+     edificio: { id: 1, nombre: 'Edificio de Ciencias' },
      recurso: {
        id: 1,
        nombre: 'Tubos de ensayo',
        tipo: { id: 2, nombre: 'material' },
-       edificio: { id: 1, nombre: 'Edificio de Ciencias' }
      }
    }]
  })
```

```diff
  @ApiBody({
    example: {
      recursoId: 1,
      cantidad: 20,
+     edificioId: 1,
      tipo: 'ingreso'
    }
  })
```

---

#### 17. `backend/seed.ts`

**Creación de recursos:** quitar `edificioId` de cada objeto.
```diff
- { nombre: 'Microscopio', tipoId: 1, edificioId: edificios[0].id, requierePreparacion: false, unidad: 'unidades', esReutilizable: true },
+ { nombre: 'Microscopio', tipoId: 1, requierePreparacion: false, unidad: 'unidades', esReutilizable: true },
```
Aplicar a los 14 recursos.

**Creación de stock:** agregar `edificioId` a cada entrada.
```diff
- const stockInicial = await stockRepo.save([
-   { recursoId: recursos[0].id, cantidadActual: 20 },
-   { recursoId: recursos[1].id, cantidadActual: 5 },
-   ...
- ]);
+ const stockInicial = await stockRepo.save([
+   { recursoId: recursos[0].id, edificioId: edificios[0].id, cantidadActual: 20 },
+   { recursoId: recursos[1].id, edificioId: edificios[0].id, cantidadActual: 5 },
+   ...
+ ]);
```
Mantener el mismo `edificioId` que tenía antes el recurso correspondiente.

**Creación de movimientos iniciales:** agregar `edificioId`.
```diff
  await movimientoRepo.save({
    recursoId: recursos[i].id,
+   edificioId: edificioDelRecurso,
    cantidad: cantidadInicial,
    tipo: TipoMovimiento.INGRESO,
  });
```

---

#### 18. `backend/src/modules/stock/stock.service.spec.ts`

Actualizar mocks y expectativas:

```diff
- relations: ['recurso', 'recurso.tipo', 'recurso.edificio'],
+ relations: ['recurso', 'recurso.tipo', 'edificio'],
```

```diff
- // findByRecursoId returns Stock | null
+ // findByRecursoId returns Stock[]
```

Mock data: mover `edificio` del objeto `recurso` al objeto raíz del stock.

---

### Frontend (7 archivos)

---

#### 19. `frontend/src/types.ts`

**`Recurso`:**
```diff
  export interface Recurso {
    id: number;
    nombre: string;
    tipo: TipoRecurso;
-   edificio: Edificio;
    unidad?: string;
    requierePreparacion?: boolean;
    esReutilizable?: boolean;
  }
```

**`StockRecurso`:**
```diff
  export interface StockRecurso {
    recursoId: number;
    cantidadActual: number;
+   edificio?: { id: number; nombre: string };
    recurso?: {
      id: number;
      nombre: string;
      tipo?: { id: number; nombre: string };
-     edificio?: { id: number; nombre: string };
    };
  }
```

**`RecursoInput`:**
```diff
  export interface RecursoInput {
    nombre: string;
    tipoId: number;
-   edificioId: number;
    unidad?: string;
    requierePreparacion?: boolean;
    esReutilizable?: boolean;
  }
```

---

#### 20. `frontend/src/utils/transformaciones.ts`

```diff
  export interface Recurso {
    id: number;
    nombre: string;
    tipo_id?: number;
    tipo_nombre?: string;
-   edificio_id: number;
    unidad: string;
    requiere_preparacion: boolean;
    es_reutilizable: boolean;
  }
```
```diff
  export function toLocalRecurso(r: RecursoExtendido): Recurso {
    return {
      id: r.id,
      nombre: r.nombre,
      tipo_id: r.tipo?.id ?? 0,
      tipo_nombre: r.tipo?.nombre ?? '',
-     edificio_id: r.edificio?.id ?? 0,
      unidad: r.unidad || 'unidades',
      requiere_preparacion: r.requierePreparacion ?? r.requiere_preparacion ?? false,
      es_reutilizable: r.esReutilizable ?? false,
    };
  }
```

---

#### 21. `frontend/src/utils/historialStock.ts`

En la generación de PDF (`buildHistorialStockPdf`):
```diff
- doc.text(`${recurso.tipo?.nombre ?? "Sin tipo"} · ${recurso.edificio?.nombre ?? "Sin edificio"}`, ...);
+ doc.text(`${recurso.tipo?.nombre ?? "Sin tipo"}`, ...);
```
El edificio ahora se obtendrá del `StockRecurso.edificio` (nivel raíz), no de `Recurso.edificio`. Evaluar si se pasa por parámetro o se omite.

---

#### 22. `frontend/src/components/GestionRecursos/RecursoDialog.tsx`

```diff
- edificio_id: recurso.edificio_id,
```
```diff
- // Eliminar campo Select de edificio del formulario
- <TextField
-   select
-   label="Edificio"
-   value={formData.edificio_id || ''}
-   onChange={(e) => handleChange('edificio_id', Number(e.target.value))}
-   ...
- >
-   {edificios.map((ed) => (...))}
- </TextField>
```

---

#### 23. `frontend/src/components/GestionRecursos/RecursosTabla.tsx`

```diff
- // Eliminar columna "Edificio"
- <TableCell>Edificio</TableCell>
```
```diff
- // Eliminar celda de edificio en cada fila
- <TableCell>{getEdificio(r.edificio_id)}</TableCell>
```
```diff
- // Eliminar filtro por edificio
- filtrosEdificio.includes(String(r.edificio_id))
```

---

#### 24. `frontend/src/hooks/useGestionRecursos.ts`

```diff
- edificioId: recurso.edificio_id,
```
Eliminar `edificioId` de los payloads de `apiRecursos.create()` y `apiRecursos.update()`.

---

#### 25. `frontend/src/components/HistorialStock/HistorialStockView.tsx`

```diff
- {recurso?.edificio?.nombre ?? "Sin edificio"}
+ {/* El edificio ahora se obtiene a nivel stock, no de recurso */}
+ {/* Si el contexto de la vista tiene acceso al StockRecurso, mostrar stock.edificio?.nombre */}
```

---

## Resumen de cambios

| Archivo | Tipo de cambio |
|---------|---------------|
| `recurso/recurso.entity.ts` | Eliminar 2 propiedades (edificioId, edificio) + import |
| `edificio/edificio.entity.ts` | Eliminar 1 propiedad (recursos) |
| `stock/stock.entity.ts` | Cambiar OneToOne→ManyToOne, agregar 2 propiedades (edificioId, edificio) |
| `stock/movimiento-stock.entity.ts` | Agregar 2 propiedades (edificioId, edificio) |
| `recurso/dto/recurso.dto.ts` | Eliminar edificioId de Create y Update DTO |
| `stock/dto/stock.dto.ts` | Mover edificio de nested recurso→raíz en StockResponseDto. Agregar edificioId en CreateMovimientoStockDto y MovimientoResponseDto |
| `recurso/recurso.service.ts` | Eliminar 'edificio' de relations y 'edificioId' de excludeKeys |
| `stock/stock.service.ts` | Refactor findAll/getStockWithRelations. findByRecursoId→retorna array. createMovimiento acepta edificioId. getCantidadDisponible acepta edificioId. getEstadisticasPorRecursoEdificio cambia join |
| `equipo/equipo.service.ts` | Inyectar StockRepository. Reemplazar e.recurso.edificioId por consulta a stock |
| `pedido/pedido.service.ts` | Pasar edificioId del laboratorio al llamar stock. Sumar stock por recursoId en getStockRecursos |
| `reserva/reserva.service.ts` | Sumar cantidadActual por recursoId entre todos los edificios |
| `stock/middlewares/stock.middleware.ts` | Filtrar por (recursoId, edificioId) |
| `recurso/recurso.module.ts` | Eliminar Edificio de imports. Eliminar RecursoEdificioIdMiddleware |
| `stock/stock.module.ts` | Sin cambios (Edificio ya importado) |
| `recurso/recurso.controller.ts` | Eliminar edificio de ejemplos Swagger. Eliminar edificioId de body examples |
| `stock/stock.controller.ts` | Agregar edificio en ejemplos Swagger a nivel raíz. Agregar edificioId en body example |
| `seed.ts` | Quitar edificioId de recursos. Agregar edificioId a stock y movimientos |
| `stock/stock.service.spec.ts` | Actualizar mocks a nueva estructura |
| `frontend/src/types.ts` | Eliminar edificio de Recurso. Agregar edificio a nivel StockRecurso. Eliminar edificioId de RecursoInput |
| `frontend/src/utils/transformaciones.ts` | Eliminar edificio_id de Recurso local y toLocalRecurso |
| `frontend/src/utils/historialStock.ts` | Actualizar referencia a edificio |
| `frontend/src/components/GestionRecursos/RecursoDialog.tsx` | Eliminar campo edificio del formulario |
| `frontend/src/components/GestionRecursos/RecursosTabla.tsx` | Eliminar columna y filtro de edificio |
| `frontend/src/hooks/useGestionRecursos.ts` | Eliminar edificioId de payloads create/update |
| `frontend/src/components/HistorialStock/HistorialStockView.tsx` | Obtener edificio desde stock.edificio |

**Total: 25 archivos (~150 líneas modificadas)**

---

## Regla de negocio: disponibilidad de equipos por edificio

| Situación | Antes | Después |
|-----------|-------|---------|
| ¿Este equipo puede usarse en este laboratorio? | `e.recurso?.edificioId === laboratorio.edificioId \|\| e.esMovible` | `tieneStock(recursoId, laboratorio.edificioId) \|\| e.esMovible` |
| ¿Qué significa "tiene stock"? | El recurso "pertenece" al edificio del laboratorio | Existe un registro de stock con `(recursoId, laboratorio.edificioId)` y `cantidadActual > 0` |

---

## Nota de base de datos

Se requiere una migración que:
1. Agregue `edificioId` a la tabla `stock` con FK hacia `edificio`
2. Copie los valores de `recurso.edificioId` a `stock.edificioId` para cada registro de stock existente
3. Agregue unique constraint `(recursoId, edificioId)` en `stock`
4. Agregue `edificioId` nullable a `movimiento_stock` con FK hacia `edificio`
5. Elimine la columna `edificioId` de la tabla `recurso`
