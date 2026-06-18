import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { swaggerConfig, responseExamples } from './swagger-config';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
    }),
  );

  const document = SwaggerModule.createDocument(app, swaggerConfig) as any;

  // Docentes
  document.paths['/docentes']['get']['responses']['200'] = {
    description: 'Lista de docentes',
    content: {
      'application/json': { example: responseExamples.docentes.list },
    },
  };
  document.paths['/docentes/{id}']['get']['responses']['200'] = {
    description: 'Docente encontrado',
    content: { 'application/json': { example: responseExamples.docentes.one } },
  };

  // Edificios
  document.paths['/edificios']['get']['responses']['200'] = {
    description: 'Lista de edificios',
    content: {
      'application/json': { example: responseExamples.edificios.list },
    },
  };
  document.paths['/edificios/{id}']['get']['responses']['200'] = {
    description: 'Edificio encontrado',
    content: {
      'application/json': { example: responseExamples.edificios.one },
    },
  };

  // Laboratorios
  document.paths['/laboratorios']['get']['responses']['200'] = {
    description: 'Lista de laboratorios',
    content: {
      'application/json': { example: responseExamples.laboratorios.list },
    },
  };
  document.paths['/laboratorios/{id}']['get']['responses']['200'] = {
    description: 'Laboratorio encontrado',
    content: {
      'application/json': { example: responseExamples.laboratorios.one },
    },
  };

  // Tipos de Recurso
  document.paths['/tipos-recurso']['get']['responses']['200'] = {
    description: 'Lista de tipos de recurso',
    content: {
      'application/json': { example: responseExamples.tiposRecurso.list },
    },
  };
  document.paths['/tipos-recurso/{id}']['get']['responses']['200'] = {
    description: 'Tipo de recurso encontrado',
    content: {
      'application/json': { example: responseExamples.tiposRecurso.one },
    },
  };

  // Recursos
  document.paths['/recursos']['get']['responses']['200'] = {
    description: 'Lista de recursos',
    content: {
      'application/json': { example: responseExamples.recursos.list },
    },
  };
  document.paths['/recursos/{id}']['get']['responses']['200'] = {
    description: 'Recurso encontrado',
    content: { 'application/json': { example: responseExamples.recursos.one } },
  };

  // Pedidos
  document.paths['/pedidos']['get']['responses']['200'] = {
    description: 'Lista de pedidos',
    content: { 'application/json': { example: responseExamples.pedidos.list } },
  };
  document.paths['/pedidos/{id}']['get']['responses']['200'] = {
    description: 'Pedido encontrado',
    content: { 'application/json': { example: responseExamples.pedidos.one } },
  };

  // Stock
  if (document.paths['/stock']) {
    document.paths['/stock']['get']['responses']['200'] = {
      description: 'Lista de stock',
      content: { 'application/json': { example: responseExamples.stock.list } },
    };
  }
  if (document.paths['/stock/{recursoId}']) {
    document.paths['/stock/{recursoId}']['get']['responses']['200'] = {
      description: 'Stock del recurso',
      content: { 'application/json': { example: responseExamples.stock.one } },
    };
  }
  if (document.paths['/stock/tipo/{tipo}']) {
    document.paths['/stock/tipo/{tipo}']['get']['responses']['200'] = {
      description: 'Stock por tipo',
      content: { 'application/json': { example: responseExamples.stock.list } },
    };
  }
  if (document.paths['/stock/movimiento']) {
    document.paths['/stock/movimiento']['post']['responses']['201'] = {
      description: 'Movimiento registrado',
      content: {
        'application/json': { example: responseExamples.stock.movimiento },
      },
    };
  }
  if (document.paths['/stock/{recursoId}/historial']) {
    document.paths['/stock/{recursoId}/historial']['get']['responses']['200'] =
      {
        description: 'Historial de movimientos',
        content: {
          'application/json': { example: responseExamples.stock.historial },
        },
      };
  }

  // Personal Mantenimiento
  if (document.paths['/personal-mantenimiento']) {
    document.paths['/personal-mantenimiento']['get']['responses']['200'] = {
      description: 'Lista de personal de mantenimiento',
      content: {
        'application/json': {
          example: responseExamples.personalMantenimiento.list,
        },
      },
    };
  }
  if (document.paths['/personal-mantenimiento/{id}']) {
    document.paths['/personal-mantenimiento/{id}']['get']['responses']['200'] =
      {
        description: 'Personal de mantenimiento encontrado',
        content: {
          'application/json': {
            example: responseExamples.personalMantenimiento.one,
          },
        },
      };
  }

  // Reactivos-Sustancias
  if (document.paths['/reactivos-sustancias']) {
    document.paths['/reactivos-sustancias']['get']['responses']['200'] = {
      description: 'Lista de vínculos',
      content: {
        'application/json': {
          example: responseExamples.reactivosSustancias.list,
        },
      },
    };
  }
  if (document.paths['/reactivos-sustancias/reactivo/{reactivoId}']) {
    document.paths['/reactivos-sustancias/reactivo/{reactivoId}']['get'][
      'responses'
    ]['200'] = {
      description: 'Sustancias del reactivo',
      content: {
        'application/json': {
          example: responseExamples.reactivosSustancias.byReactivo,
        },
      },
    };
  }
  if (document.paths['/reactivos-sustancias']) {
    document.paths['/reactivos-sustancias']['post']['responses']['201'] = {
      description: 'Vínculo creado',
      content: {
        'application/json': {
          example: responseExamples.reactivosSustancias.create,
        },
      },
    };
  }
  if (document.paths['/reactivos-sustancias/{id}']) {
    document.paths['/reactivos-sustancias/{id}']['delete']['responses']['204'] =
      {
        description: 'Vínculo eliminado',
        content: { 'application/json': { example: null } },
      };
  }

  // Reservas
  if (document.paths['/reservas/fecha/{fecha}']) {
    document.paths['/reservas/fecha/{fecha}']['get']['responses']['200'] = {
      description: 'Reservas por fecha',
      content: {
        'application/json': { example: responseExamples.reservas.list },
      },
    };
  }
  if (document.paths['/reservas/rango']) {
    document.paths['/reservas/rango']['get']['responses']['200'] = {
      description: 'Reservas por rango de fechas',
      content: {
        'application/json': { example: responseExamples.reservas.list },
      },
    };
  }
  if (document.paths['/reservas/pedido/{pedidoId}']) {
    document.paths['/reservas/pedido/{pedidoId}']['get']['responses']['200'] = {
      description: 'Reservas del pedido',
      content: {
        'application/json': { example: responseExamples.reservas.byPedido },
      },
    };
  }
  if (document.paths['/reservas/agenda']) {
    document.paths['/reservas/agenda']['get']['responses']['200'] = {
      description: 'Agenda agrupada por fecha',
      content: {
        'application/json': { example: responseExamples.reservas.agenda },
      },
    };
  }
  if (document.paths['/reservas/crear']) {
    document.paths['/reservas/crear']['post']['responses']['201'] = {
      description: 'Reservas creadas',
      content: {
        'application/json': { example: responseExamples.reservas.create },
      },
    };
  }
  if (document.paths['/reservas/pedido/{pedidoId}']) {
    document.paths['/reservas/pedido/{pedidoId}']['delete']['responses'][
      '200'
    ] = {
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
bootstrap();
