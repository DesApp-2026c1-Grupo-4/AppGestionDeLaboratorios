import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Docente } from './docente.entity';
import { DocenteService } from './docente.service';
import { DocenteController } from './docente.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Docente])],
  providers: [DocenteService],
  controllers: [DocenteController],
  exports: [DocenteService],
})
export class DocenteModule {}