import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Edificio } from './edificio.entity';
import { EdificioService } from './edificio.service';
import { EdificioController } from './edificio.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Edificio])],
  providers: [EdificioService],
  controllers: [EdificioController],
  exports: [EdificioService],
})
export class EdificioModule {}