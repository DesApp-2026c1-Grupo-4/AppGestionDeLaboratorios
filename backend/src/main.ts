import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    transform: true,
  }));

  const config = new DocumentBuilder()
    .setTitle('API Gestión de Laboratorios')
    .setDescription(`
# Sistema de Gestión de Laboratorios

## Descripción
API REST para gestionar pedidos de uso de laboratorios educativos.

## Entidades
- **Docente**: Profesores que realizan pedidos
- **Edificio**: Edificios del campus
- **Laboratorio**: Laboratorios físicos
- **TipoRecurso**: Tipos de recursos (equipo, material, reactivo)
- **Recurso**: Catálogo de recursos
- **Pedido**: Solicitudes de uso de laboratorio
- **PedidoRecurso**: Recursos solicitados en un pedido

## Autenticación
Pendiente (frontend no implementado)
    `)
    .setVersion('1.0')
    .addTag('Docentes', 'Gestión de docentes')
    .addTag('Edificios', 'Gestión de edificios')
    .addTag('Laboratorios', 'Gestión de laboratorios')
    .addTag('Tipos de Recurso', 'Catálogo de tipos de recurso')
    .addTag('Recursos', 'Catálogo de recursos')
    .addTag('Pedidos', 'Gestión de pedidos de laboratorio')
    .build();
  
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  app.enableCors();
  await app.listen(process.env.PORT ?? 3000);
  console.log(`Servidor corriendo en el puerto ${process.env.PORT ?? 3000}`);
  console.log(`Documentación disponible en http://localhost:${process.env.PORT ?? 3000}/api`);
}
bootstrap();