import {
  HttpStatus,
  HttpCode,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { FotosService } from './fotos.service.js';
import { CreateFotoDto } from './dto/create-foto.dto.js';
import { UpdateFotoDto } from './dto/update-foto.dto.js';
import { QueryFotosDto } from './dto/query-fotos.dto.js';
import { Rol } from '../usuarios/entities/usuario.entity.js';
import { Public, Roles } from '../auth/decorators.js';
import { UsuarioActual } from '../auth/usuario-actual.decorator.js';
import type { UsuarioJwtPayload } from '../auth/usuario-actual.decorator.js';
import { ApiTags } from '@nestjs/swagger';

@Controller('fotos')
export class FotosController {
  constructor(private readonly fotosService: FotosService) {}

  @ApiTags('albumes')
  @Public()
  @Get()
  findAll(@Query() filtro: QueryFotosDto) {
    return this.fotosService.findAll(filtro);
  }

  @Public()
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.fotosService.findOne(id);
  }

  @Post()
  create(
    @Body() datos: CreateFotoDto,
    @UsuarioActual() usuario: UsuarioJwtPayload,
  ) {
    return this.fotosService.create(datos, usuario.sub);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateFotoDto,
    @UsuarioActual() usuario: UsuarioJwtPayload,
  ) {
    return this.fotosService.update(id, dto, usuario);
  }

  @Roles(Rol.ADMIN)
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.fotosService.remove(id);
  }

  
}