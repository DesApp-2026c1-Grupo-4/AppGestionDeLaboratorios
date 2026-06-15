# Implementación de Tareas Pre-Clase y Post-Clase en el Backend

## Resumen

Esta documentación describe los cambios necesarios en el backend para implementar el soporte de tipos de tareas (pre-clase y post-clase) y los endpoints necesarios para la nueva funcionalidad de edición masiva.

## Requisitos

### 1. Agregar soporte para tipos de tareas
- Agregar campo `tipo` a la entidad de Tarea
- Agregar validación para tipos permitidos ("pre-clase", "post-clase")
- Agregar soporte para filtrar tareas por tipo

### 2. Agregar endpoints para operaciones por tipo
- `GET /tareas/pedido/:pedidoId/tipo/:tipo` - Obtener tareas por tipo
- `PATCH /tareas/batch` - Actualizar múltiples tareas en una sola solicitud (para "Guardar cambios")

### 3. Agregar soporte para edición masiva
- Agregar endpoint para actualizar múltiples tareas en una solicitud
- Agregar validación para actualizaciones masivas
- Agregar registro de historial para cambios masivos

## Arquitectura de la Solución

### 1. Actualizar la entidad de Tarea

El modelo de Tarea en `tarea.entity.ts` necesita un nuevo campo:

```typescript
@Entity('tareas')
export class Tarea {
  // ... campos existentes
  @Column({ type: 'enum', enum: ['pre-clase', 'post-clase'], default: 'pre-clase' })
  tipo: string;
  
  @Column({ nullable: true })
  recursoId?: number;
  
  // ... más campos
}
```

### 2. Actualizar DTOs

#### CreateTareaDto:
```typescript
export class CreateTareaDto {
  @IsNumber()
  pedidoId: number;
  
  @IsString()
  @MaxLength(500)
  descripcion: string;
  
  @IsOptional()
  @IsEnum(['pre-clase', 'post-clase'])
  tipo?: 'pre-clase' | 'post-clase';
  
  @IsOptional()
  @IsNumber()
  recursoId?: number;
}
```

#### UpdateTareaDto (agregar campo de tipo):
```typescript
export class UpdateTareaDto {
  @IsOptional()
  @IsString()
  @MaxLength(500)
  descripcion?: string;
  
  @IsOptional()
  @IsEnum(['pendiente', 'completada'])
  estado?: EstadoTarea;
  
  @IsOptional()
  @IsEnum(['pre-clase', 'post-clase'])
  tipo?: 'pre-clase' | 'post-clase';
}
```

#### CreateTareaBatchDto (agregar soporte para tipo):
```typescript
export class CreateTareaBatchDto {
  @IsNumber()
  pedidoId: number;
  
  @ValidateNested({ each: true })
  @Type(() => CreateTareaItemDto)
  tareas: CreateTareaItemDto[];
}

export class CreateTareaItemDto {
  @IsString()
  @MaxLength(500)
  descripcion: string;
  
  @IsOptional()
  @IsEnum(['pre-clase', 'post-clase'])
  tipo?: 'pre-clase' | 'post-clase';
  
  @IsOptional()
  @IsNumber()
  recursoId?: number;
}
```

#### UpdateTareasBatchDto (nuevo DTO para edición masiva):
```typescript
export class UpdateTareasBatchDto {
  @ValidateNested({ each: true })
  @Type(() => UpdateTareaItemDto)
  tareas: UpdateTareaItemDto[];
}

export class UpdateTareaItemDto {
  @IsNumber()
  id: number;
  
  @IsOptional()
  @IsString()
  @MaxLength(500)
  descripcion?: string;
  
  @IsOptional()
  @IsEnum(['pendiente', 'completada'])
  estado?: EstadoTarea;
  
  @IsOptional()
  @IsEnum(['pre-clase', 'post-clase'])
  tipo?: 'pre-clase' | 'post-clase';
}
```

### 3. Agregar servicio para operaciones por tipo

#### Agregar métodos al TareaService:
```typescript
@Injectable()
export class TareaService {
  // ... métodos existentes
  
  async findByPedidoAndTipo(pedidoId: number, tipo: string): Promise<Tarea[]> {
    const pedido = await this.pedidoRepository.findOneBy({ id: pedidoId });
    if (!pedido) {
      throw new NotFoundException(`Pedido con ID ${pedidoId} no encontrado`);
    }
    
    const tareas = await this.tareaRepository.find({
      where: { 
        pedidoId,
        tipo,
      },
      relations: ['recurso', 'recurso.tipo'],
      order: { creadoEn: 'ASC' },
    });
    
    return tareas.map(t => this.excludeTareaKeys(t));
  }
  
  async updateBatch(updateBatchDto: UpdateTareasBatchDto): Promise<Tarea[]> {
    const tareasActualizadas: Tarea[] = [];
    const cambios: Array<{ tareaId: number; descripcion: string; estado: string; tipo: string }> = [];
    
    for (const tareaDto of updateBatchDto.tareas) {
      const tarea = await this.tareaRepository.findOne({ where: { id: tareaDto.id } });
      if (!tarea) {
        throw new NotFoundException(`Tarea con ID ${tareaDto.id} no encontrada`);
      }
      
      const cambiosRealizados: string[] = [];
      
      if (tareaDto.descripcion && tarea.descripcion !== tareaDto.descripcion) {
        cambiosRealizados.push(`descripción de "${tarea.descripcion}" a "${tareaDto.descripcion}"`);
      }
      
      if (tareaDto.estado && tarea.estado !== tareaDto.estado) {
        cambiosRealizados.push(`estado de "${tarea.estado}" a "${tareaDto.estado}"`);
      }
      
      if (tareaDto.tipo && tarea.tipo !== tareaDto.tipo) {
        cambiosRealizados.push(`tipo de "${tarea.tipo}" a "${tareaDto.tipo}"`);
      }
      
      if (cambiosRealizados.length > 0) {
        if (tareaDto.descripcion) tarea.descripcion = tareaDto.descripcion;
        if (tareaDto.estado) tarea.estado = tareaDto.estado;
        if (tareaDto.tipo) tarea.tipo = tareaDto.tipo;
        
        const tareaActualizada = await this.tareaRepository.save(tarea);
        cambios.push({
          tareaId: tareaActualizada.id,
          descripcion: tareaActualizada.descripcion,
          estado: tareaActualizada.estado,
          tipo: tareaActualizada.tipo,
        });
        
        tareasActualizadas.push(tareaActualizada);
        
        await this.historialService.registrarCambio(
          tarea.pedidoId,
          EventoTarea.CAMBIO_ESTADO,
          `Tarea "${tarea.descripcion}" actualizada: ${cambiosRealizados.join(', ')}.`,
        );
      }
    }
    
    return tareasActualizadas.map(t => this.excludeTareaKeys(t));
  }
  
  async getProgresoPorTipo(pedidoId: number, tipo: string): Promise<ProgresoTareas> {
    const tareas = await this.tareaRepository.find({ 
      where: { 
        pedidoId,
        tipo,
      } 
    });
    
    const total = tareas.length;
    const completadas = tareas.filter(t => t.estado === EstadoTarea.COMPLETADA).length;
    const pendientes = total - completadas;
    const porcentaje = total > 0 ? Math.round((completadas / total) * 100) : 0;
    
    return { total, completadas, pendientes, porcentaje };
  }
}
```

### 4. Agregar controlador para nuevos endpoints

#### Agregar métodos al TareaController:
```typescript
@Controller('tareas')
export class TareaController {
  // ... controladores existentes
  
  @Get('pedido/:pedidoId/tipo/:tipo')
  @ApiOperation({ summary: 'Obtener tareas de un pedido por tipo' })
  @ApiParam({ name: 'pedidoId', description: 'ID del pedido', type: Number })
  @ApiParam({ name: 'tipo', description: 'Tipo de tarea', enum: ['pre-clase', 'post-clase'] })
  @ApiResponse({ status: 200, description: 'Tareas del tipo especificado', type: [Tarea] })
  @ApiResponse({ status: 404, description: 'Pedido no encontrado' })
  async findByPedidoAndTipo(
    @Param('pedidoId') pedidoId: string,
    @Param('tipo') tipo: string,
  ) {
    return this.tareaService.findByPedidoAndTipo(+pedidoId, tipo);
  }
  
  @Patch('batch')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Actualizar múltiples tareas en una solicitud (para "Guardar cambios")' })
  @ApiResponse({ status: 200, description: 'Tareas actualizadas', type: [Tarea] })
  @ApiResponse({ status: 400, description: 'Datos inválidos' })
  @ApiBody({
    schema: {
      type: 'object',
      example: {
        tareas: [
          { id: 1, descripcion: 'Nueva descripción pre-clase', estado: 'completada', tipo: 'pre-clase' },
          { id: 2, descripcion: 'Nueva descripción post-clase', tipo: 'post-clase' }
        ]
      }
    }
  })
  async updateBatch(@Body() updateBatchDto: UpdateTareasBatchDto) {
    return this.tareaService.updateBatch(updateBatchDto);
  }
  
  @Get('pedido/:pedidoId/progreso/:tipo')
  @ApiOperation({ summary: 'Obtener progreso de tareas de un pedido por tipo' })
  @ApiParam({ name: 'pedidoId', description: 'ID del pedido', type: Number })
  @ApiParam({ name: 'tipo', description: 'Tipo de tarea', enum: ['pre-clase', 'post-clase'] })
  @ApiResponse({ status: 200, description: 'Progreso de tareas', type: Object })
  @ApiResponse({ status: 404, description: 'Pedido no encontrado' })
  async getProgresoByTipo(
    @Param('pedidoId') pedidoId: string,
    @Param('tipo') tipo: string,
  ) {
    return this.tareaService.getProgresoPorTipo(+pedidoId, tipo);
  }
}
```

### 5. Agregar middleware de validación

#### Validar tipo en el middleware:
```typescript
export class ValidateTareaTipoMiddleware {
  static async use(req: any, res: any, next: any) {
    const { tipo } = req.body;
    
    if (tipo && !['pre-clase', 'post-clase'].includes(tipo)) {
      throw new BadRequestException('Tipo inválido. Debe ser "pre-clase" o "post-clase"');
    }
    
    next();
  }
}
```

## Lista de Verificación de Implementación

### Backend
- [ ] Agregar campo `tipo` a la entidad de Tarea en `tarea.entity.ts`
- [ ] Agregar validación para tipos permitidos en los DTOs
- [ ] Agregar soporte para campo de tipo en CreateTareaDto
- [ ] Agregar soporte para campo de tipo en UpdateTareaDto
- [ ] Agregar soporte para campo de tipo en CreateTareaBatchDto
- [ ] Crear nuevo DTO UpdateTareasBatchDto para edición masiva
- [ ] Agregar métodos al TareaService:
  - `findByPedidoAndTipo`
  - `updateBatch`
  - `getProgresoPorTipo`
- [ ] Agregar endpoints al TareaController:
  - `GET /tareas/pedido/:pedidoId/tipo/:tipo`
  - `PATCH /tareas/batch` (para "Guardar cambios")
  - `GET /tareas/pedido/:pedidoId/progreso/:tipo`
- [ ] Agregar middleware de validación para tipo de tarea
- [ ] Agregar registro de historial para cambios masivos
- [ ] Agregar validación para actualizaciones masivas
- [ ] Agregar soporte para actualizaciones parciales en lote
- [ ] Agregar soporte para actualizaciones atómicas
- [ ] Agregar pruebas unitarias para nuevos métodos
- [ ] Agregar pruebas de integración para nuevos endpoints

## Beneficios

1. **Soporte para tipos de tareas**: El backend ahora soporta pre-clase y post-clase
2. **Edición masiva eficiente**: Los usuarios pueden editar múltiples tareas en una solicitud
3. **Filtrado por tipo**: Los usuarios pueden filtrar tareas por tipo
4. **Seguimiento de progreso**: Los usuarios pueden ver el progreso por tipo
5. **Reducción de llamadas a API**: Las actualizaciones masivas reducen el número de solicitudes
6. **Mejor rendimiento**: Las operaciones por tipo son más eficientes

## Consideraciones de Diseño

1. **Manejo de concurrencia**: Las actualizaciones masivas deben manejar el control de concurrencia
2. **Atomicidad**: Las actualizaciones masivas deben ser atómicas (todas o ninguna)
3. **Registros de historial**: Cada cambio debe registrarse en el historial
4. **Validación**: Validar todas las tareas antes de procesarlas
5. **Errores granulares**: Proporcionar errores detallados para tareas individuales
6. **Optimización de rendimiento**: Las consultas por tipo deben ser eficientes

## Notas Adicionales

1. **Compatibilidad con versiones anteriores**: Asegurar que el campo de tipo sea opcional para mantener la compatibilidad con versiones anteriores
2. **Migración de datos**: Si hay datos existentes, considerar agregar un valor por defecto para el tipo
3. **Documentación de API**: Actualizar la documentación de Swagger para los nuevos endpoints
4. **Guías de estilo**: Seguir las convenciones de nomenclatura y estilo existentes
5. **Seguridad**: Asegurar que el middleware de autenticación y autorización se aplique a los nuevos endpoints

## Ejemplo de Uso

### Obtener tareas pre-clase:
```bash
curl -X GET "http://localhost:3000/tareas/pedido/123/tipo/pre-clase" \
  -H "Authorization: Bearer <token>"
```

### Obtener progreso de tareas post-clase:
```bash
curl -X GET "http://localhost:3000/tareas/pedido/123/progreso/post-clase" \
  -H "Authorization: Bearer <token>"
```

### Actualizar tareas masivamente:
```bash
curl -X PATCH "http://localhost:3000/tareas/batch" \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "tareas": [
      { "id": 1, "descripcion": "Nueva descripción pre-clase", "estado": "completada", "tipo": "pre-clase" },
      { "id": 2, "descripcion": "Nueva descripción post-clase", "tipo": "post-clase" }
    ]
  }'
```
