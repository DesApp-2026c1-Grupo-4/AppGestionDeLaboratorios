import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Recurso } from './recurso.entity';
import { RecursoService } from './recurso.service';
import { RecursoController } from './recurso.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Recurso])],
  providers: [RecursoService],
  controllers: [RecursoController],
  exports: [RecursoService],
})
export class RecursoModule {}