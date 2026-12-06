import { Controller } from '@nestjs/common';
import { AlbumesService } from './albumes.service.js';
import { Get } from '@nestjs/common';
import { Param, ParseIntPipe } from '@nestjs/common';
import { Post } from '@nestjs/common';
import {CreateAlbumDto} from './dto/create-album.dto.js'
import { UpdateAlbumDto } from './dto/update-album.dto.js';
import { Patch } from '@nestjs/common';
import { Delete } from '@nestjs/common';
import { Body } from '@nestjs/common';
import { HttpCode } from '@nestjs/common';
import { HttpStatus } from '@nestjs/common';
import { Public } from '../auth/decorators.js';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('albumes')
@Public()
@Controller('albumes')
export class AlbumesController {
    constructor(private readonly albumesService: AlbumesService) {}
    @Get()
    findAll(){
        return this.albumesService.findAll();
    }

    @Get(':id/fotos')
    findFotos(@Param('id', ParseIntPipe) id: number){
        return this.albumesService.findFotos(id);
    }

    @Post()
    create(@Body() dto: CreateAlbumDto) {
    return this.albumesService.create(dto);
    }

    @Patch(':id')
    update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateAlbumDto,
    ) {
    return this.albumesService.update(id, dto);
    }

    @Delete(':id')
    @HttpCode(HttpStatus.NO_CONTENT)
    remove(@Param('id', ParseIntPipe) id: number) {
    return this.albumesService.remove(id);
    }
}
