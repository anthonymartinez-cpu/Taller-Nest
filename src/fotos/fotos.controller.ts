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
  DefaultValuePipe,
  ParseFloatPipe, 
} from '@nestjs/common';
import { FotosService } from './fotos.service.js';
import type { Foto } from './entities/foto.entity.js';
import { max } from 'rxjs';
import { CreateFotoDto } from './dto/create-foto.dto.js';
import { UpdateFotoDto } from './dto/update-foto.dto.js';
import { QueryFotosDto } from './dto/query-fotos.dto.js';
import { Rol } from '../usuarios/entities/usuario.entity.js';
import { Public, Roles } from '../auth/decorators.js';


@Controller('fotos')
export class FotosController {
  constructor(private readonly fotosService: FotosService) {}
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

  /*@Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number): Promise<Foto> {
    return this.fotosService.findOne(id);
  }*/

 /* @Post()
  create(@Body() dto: CreateFotoDto) {
    return this.fotosService.create(dto);
  }*/

  @Post()
  async create(@Body() datos: CreateFotoDto) {
    return this.fotosService.create(datos);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateFotoDto,
  ) {
    return this.fotosService.update(id, dto);
  }

  /*@Patch(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() datos: Partial<Foto>,
  ): Promise<Foto> {
    return this.fotosService.update(id, datos);
  }*/
  @Roles(Rol.ADMIN) // solo administradores
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.fotosService.remove(id);
  }

  /*@Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    await this.fotosService.remove(id);
  }*/
  // /api/fotos?min=3&max=5&1=foto&page=1&limit=5
  /*@Get()
  findAll(
    @Query('min', new DefaultValuePipe(0), ParseFloatPipe) min: number,
    @Query('max', new DefaultValuePipe(5), ParseFloatPipe) max: number,
    @Query('q') q: string | undefined,
    @Query('etiqueta') etiqueta: string | undefined,
    @Query('orden') orden: 'asc' | 'desc' | undefined,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
){
  return this.fotosService.findAll({ min, max, q, page, limit});
}*/
}
