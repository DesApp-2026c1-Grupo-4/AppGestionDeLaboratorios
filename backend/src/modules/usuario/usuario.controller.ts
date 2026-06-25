import {
  Controller,
  Get,
  Post,
  Put,
  Patch,
  Body,
  Param,
  HttpCode,
  HttpStatus,
  ForbiddenException,
  ConflictException,
  Req,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { UsuarioService } from './usuario.service';
import { CreateUsuarioDto } from './dto/create-usuario.dto';
import { UpdateUsuarioDto } from './dto/update-usuario.dto';
import type { Request } from 'express';

@ApiTags('Usuarios')
@Controller('usuarios')
export class UsuarioController {
  constructor(private readonly usuarioService: UsuarioService) {}

  @Get()
  @ApiOperation({ summary: 'Obtener todos los usuarios' })
  @ApiResponse({ status: 200, description: 'Lista de usuarios' })
  async findAll(@Req() req: Request) {
    this.verificarGestor(req);
    return this.usuarioService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener un usuario por ID' })
  @ApiResponse({ status: 200, description: 'Usuario encontrado' })
  @ApiResponse({ status: 404, description: 'Usuario no encontrado' })
  async findOne(@Param('id') id: string, @Req() req: Request) {
    this.verificarGestor(req);
    return this.usuarioService.findOne(+id);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Crear un nuevo usuario' })
  @ApiResponse({ status: 201, description: 'Usuario creado' })
  @ApiResponse({ status: 409, description: 'Email duplicado' })
  async create(@Body() dto: CreateUsuarioDto, @Req() req: Request) {
    this.verificarGestor(req);
    const existing = await this.usuarioService.findByEmail(dto.email);
    if (existing) {
      throw new ConflictException(
        'Ya existe un usuario con ese correo electrónico.',
      );
    }
    return this.usuarioService.create(dto);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Actualizar un usuario' })
  @ApiResponse({ status: 200, description: 'Usuario actualizado' })
  @ApiResponse({ status: 404, description: 'Usuario no encontrado' })
  @ApiResponse({ status: 409, description: 'Email duplicado' })
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateUsuarioDto,
    @Req() req: Request,
  ) {
    this.verificarGestor(req);
    if (dto.email) {
      const existing = await this.usuarioService.findByEmail(dto.email);
      if (existing && existing.id !== +id) {
        throw new ConflictException(
          'Ya existe un usuario con ese correo electrónico.',
        );
      }
    }
    return this.usuarioService.update(+id, dto);
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Activar o desactivar un usuario' })
  @ApiResponse({ status: 200, description: 'Estado actualizado' })
  @ApiResponse({ status: 404, description: 'Usuario no encontrado' })
  async updateStatus(
    @Param('id') id: string,
    @Body() body: { activo: boolean },
    @Req() req: Request,
  ) {
    this.verificarGestor(req);
    return this.usuarioService.updateStatus(+id, body.activo);
  }

  private verificarGestor(req: Request): void {
    const user = (req as any).user;
    if (!user || user.rol !== 'Gestor') {
      throw new ForbiddenException(
        'Solo los gestores pueden administrar usuarios.',
      );
    }
  }
}
