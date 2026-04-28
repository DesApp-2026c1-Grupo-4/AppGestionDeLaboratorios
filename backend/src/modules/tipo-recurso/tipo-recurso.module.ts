import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TipoRecurso } from './tipo-recurso.entity';
import { TipoRecursoService } from './tipo-recurso.service';
import { TipoRecursoController } from './tipo-recurso.controller';

@Module({
  imports: [TypeOrmModule.forFeature([TipoRecurso])],
  providers: [TipoRecursoService],
  controllers: [TipoRecursoController],
  exports: [TipoRecursoService],
})
export class TipoRecursoModule {}