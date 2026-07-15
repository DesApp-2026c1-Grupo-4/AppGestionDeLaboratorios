import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule } from '@nestjs/swagger';
import { swaggerConfig, responseExamples } from './swagger-config';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
    }),
  );

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  const p = document.paths as Record<
    string,
    Record<string, { responses: Record<string, unknown> }>
  >;

  // Docentes
  p['/docentes']['get'].responses['200'] = {
    description: 'Lista de docentes',
    content: {
      'application/json': { example: responseExamples.docentes.list },
    },
  };
  p['/docentes/{id}']['get']['responses']['200'] = {
    description: 'Docente encontrado',
    content: { 'application/json': { example: responseExamples.docentes.one } },
  };

  // Edificios
  p['/edificios']['get']['responses']['200'] = {
    description: 'Lista de edificios',
    content: {
      'application/json': { example: responseExamples.edificios.list },
    },
  };
  if (p['/edificios/{id}']?.['get']) {
    p['/edificios/{id}']['get']['responses']['200'] = {
      description: 'Edificio encontrado',
      content: {
        'application/json': { example: responseExamples.edificios.one },
      },
    };
  }

  // Laboratorios
  p['/laboratorios']['get']['responses']['200'] = {
    description: 'Lista de laboratorios',
    content: {
      'application/json': { example: responseExamples.laboratorios.list },
    },
  };
  if (p['/laboratorios/{id}']?.['get']) {
    p['/laboratorios/{id}']['get']['responses']['200'] = {
      description: 'Laboratorio encontrado',
      content: {
        'application/json': { example: responseExamples.laboratorios.one },
      },
    };
  }

  // Tipos de Recurso
  p['/tipos-recurso']['get']['responses']['200'] = {
    description: 'Lista de tipos de recurso',
    content: {
      'application/json': { example: responseExamples.tiposRecurso.list },
    },
  };
  p['/tipos-recurso/{id}']['get']['responses']['200'] = {
    description: 'Tipo de recurso encontrado',
    content: {
      'application/json': { example: responseExamples.tiposRecurso.one },
    },
  };

  // Recursos
  p['/recursos']['get']['responses']['200'] = {
    description: 'Lista de recursos',
    content: {
      'application/json': { example: responseExamples.recursos.list },
    },
  };
  p['/recursos/{id}']['get']['responses']['200'] = {
    description: 'Recurso encontrado',
    content: { 'application/json': { example: responseExamples.recursos.one } },
  };

  // Pedidos
  p['/pedidos']['get']['responses']['200'] = {
    description: 'Lista de pedidos',
    content: { 'application/json': { example: responseExamples.pedidos.list } },
  };
  p['/pedidos/{id}']['get']['responses']['200'] = {
    description: 'Pedido encontrado',
    content: { 'application/json': { example: responseExamples.pedidos.one } },
  };

  // Stock
  if (p['/stock']) {
    p['/stock']['get']['responses']['200'] = {
      description: 'Lista de stock',
      content: { 'application/json': { example: responseExamples.stock.list } },
    };
  }
  if (p['/stock/{recursoId}']) {
    p['/stock/{recursoId}']['get']['responses']['200'] = {
      description: 'Stock del recurso',
      content: { 'application/json': { example: responseExamples.stock.one } },
    };
  }
  if (p['/stock/tipo/{tipo}']) {
    p['/stock/tipo/{tipo}']['get']['responses']['200'] = {
      description: 'Stock por tipo',
      content: { 'application/json': { example: responseExamples.stock.list } },
    };
  }
  if (p['/stock/movimiento']) {
    p['/stock/movimiento']['post']['responses']['201'] = {
      description: 'Movimiento registrado',
      content: {
        'application/json': { example: responseExamples.stock.movimiento },
      },
    };
  }
  if (p['/stock/{recursoId}/historial']) {
    p['/stock/{recursoId}/historial']['get']['responses']['200'] = {
      description: 'Historial de movimientos',
      content: {
        'application/json': { example: responseExamples.stock.historial },
      },
    };
  }

  // Personal Mantenimiento
  if (p['/personal-mantenimiento']) {
    p['/personal-mantenimiento']['get']['responses']['200'] = {
      description: 'Lista de personal de mantenimiento',
      content: {
        'application/json': {
          example: responseExamples.personalMantenimiento.list,
        },
      },
    };
  }
  if (p['/personal-mantenimiento/{id}']) {
    p['/personal-mantenimiento/{id}']['get']['responses']['200'] = {
      description: 'Personal de mantenimiento encontrado',
      content: {
        'application/json': {
          example: responseExamples.personalMantenimiento.one,
        },
      },
    };
  }

  // Reactivos-Sustancias
  if (p['/reactivos-sustancias/reactivo/{reactivoId}']) {
    p['/reactivos-sustancias/reactivo/{reactivoId}']['get']['responses'][
      '200'
    ] = {
      description: 'Sustancias del reactivo',
      content: {
        'application/json': {
          example: responseExamples.reactivosSustancias.byReactivo,
        },
      },
    };
  }
  if (p['/reactivos-sustancias']) {
    p['/reactivos-sustancias']['post']['responses']['201'] = {
      description: 'Vínculo creado',
      content: {
        'application/json': {
          example: responseExamples.reactivosSustancias.create,
        },
      },
    };
  }
  if (p['/reactivos-sustancias/{id}']) {
    p['/reactivos-sustancias/{id}']['delete']['responses']['204'] = {
      description: 'Vínculo eliminado',
      content: { 'application/json': { example: null } },
    };
  }

  // Reservas
  if (p['/reservas/fecha/{fecha}']) {
    p['/reservas/fecha/{fecha}']['get']['responses']['200'] = {
      description: 'Reservas por fecha',
      content: {
        'application/json': { example: responseExamples.reservas.list },
      },
    };
  }
  if (p['/reservas/rango']) {
    p['/reservas/rango']['get']['responses']['200'] = {
      description: 'Reservas por rango de fechas',
      content: {
        'application/json': { example: responseExamples.reservas.list },
      },
    };
  }
  if (p['/reservas/pedido/{pedidoId}']) {
    p['/reservas/pedido/{pedidoId}']['get']['responses']['200'] = {
      description: 'Reservas del pedido',
      content: {
        'application/json': { example: responseExamples.reservas.byPedido },
      },
    };
  }
  if (p['/reservas/agenda']) {
    p['/reservas/agenda']['get']['responses']['200'] = {
      description: 'Agenda agrupada por fecha',
      content: {
        'application/json': { example: responseExamples.reservas.agenda },
      },
    };
  }
  if (p['/reservas/crear']) {
    p['/reservas/crear']['post']['responses']['201'] = {
      description: 'Reservas creadas',
      content: {
        'application/json': { example: responseExamples.reservas.create },
      },
    };
  }
  if (p['/reservas/pedido/{pedidoId}']) {
    p['/reservas/pedido/{pedidoId}']['delete']['responses']['200'] = {
      description: 'Reservas eliminadas',
      content: {
        'application/json': { example: responseExamples.reservas.delete },
      },
    };
  }

  SwaggerModule.setup('api', app, document);

  app.enableCors();
  await app.listen(process.env.PORT ?? 3000);
  console.log(`Servidor en puerto ${process.env.PORT ?? 3000}`);
  console.log(`Swagger en http://localhost:${process.env.PORT ?? 3000}/api`);
}
void bootstrap();
