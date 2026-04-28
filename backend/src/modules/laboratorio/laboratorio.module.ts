import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Laboratorio } from './laboratorio.entity';
import { LaboratorioService } from './laboratorio.service';
import { LaboratorioController } from './laboratorio.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Laboratorio])],
  providers: [LaboratorioService],
  controllers: [LaboratorioController],
  exports: [LaboratorioService],
})
export class LaboratorioModule {}