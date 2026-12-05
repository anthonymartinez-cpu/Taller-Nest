import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, ILike, In, Repository } from 'typeorm';
import type { UsuarioJwtPayload } from '../auth/usuario-actual.decorator.js';
import { Rol } from '../usuarios/entities/usuario.entity.js';
import { CreateFotoDto } from './dto/create-foto.dto.js';
import { UpdateFotoDto } from './dto/update-foto.dto.js';
import { Etiqueta } from './entities/etiqueta.entity.js';
import { Foto } from './entities/foto.entity.js';

export interface FiltroFotos {
  min: number;
  max: number;
  q?: string;
  etiqueta?: string;
  orden?: 'asc' | 'desc';
  page: number;
  limit: number;
}

@Injectable()
export class FotosService {
  constructor(
    @InjectRepository(Foto)
    private readonly fotosRepo: Repository<Foto>,
    @InjectRepository(Etiqueta)
    private readonly etiquetasRepo: Repository<Etiqueta>,
  ) {}

  async create(
    { albumId, etiquetas, ...datos }: CreateFotoDto,
    usuarioId: number,
  ) {
    const etiquetasResueltas = await this.buscarOCrearEtiquetas(etiquetas);

    const foto = this.fotosRepo.create({
      ...datos,
      album: albumId ? ({ id: albumId } as Foto['album']) : null,
      etiquetas: etiquetasResueltas,
      usuario: { id: usuarioId } as Foto['usuario'],
    });

    const guardada = await this.fotosRepo.save(foto);
    return this.findOne(guardada.id);
  }

  private async buscarOCrearEtiquetas(textos: string[] = []): Promise<Etiqueta[]> {
    const limpios = [
      ...new Set(
        textos
          .map((t) => t.trim().toLowerCase())
          .filter((t) => t.length > 0),
      ),
    ];

    if (limpios.length === 0) {
      return [];
    }

    const existentes = await this.etiquetasRepo.findBy({ texto: In(limpios) });
    const nuevas = limpios
      .filter((texto) => !existentes.some((e) => e.texto === texto))
      .map((texto) => this.etiquetasRepo.create({ texto }));

    const creadas = nuevas.length > 0 ? await this.etiquetasRepo.save(nuevas) : [];
    return [...existentes, ...creadas];
  }

  async findAll({ min, max, q, etiqueta, orden, page, limit }: FiltroFotos) {
    const direccionOrden = orden === 'desc' ? 'DESC' : 'ASC';

    const [data, total] = await this.fotosRepo.findAndCount({
      where: {
        calificacion: Between(min, max),
        ...(q && { titulo: ILike(`%${q}%`) }),
        ...(etiqueta && { etiquetas: { texto: etiqueta } }),
      },
      relations: {
        album: true,
        etiquetas: true,
        usuario: true,
      },
      order: {
        calificacion: direccionOrden,
        id: 'ASC',
      },
      skip: (page - 1) * limit,
      take: limit,
    });

    return { data, total, page, limit };
  }

  async findOne(id: number): Promise<Foto> {
    const foto = await this.fotosRepo.findOne({
      where: { id },
      relations: {
        album: true,
        etiquetas: true,
        usuario: true,
      },
    });
    if (!foto) throw new NotFoundException(`Foto ${id} no encontrada`);
    return foto;
  }

  async update(
    id: number,
    { albumId, etiquetas, ...datos }: UpdateFotoDto,
    usuario: UsuarioJwtPayload,
  ) {
    const foto = await this.fotosRepo.findOne({
      where: { id },
      relations: {
        album: true,
        etiquetas: true,
        usuario: true,
      },
    });

    if (!foto) {
      throw new NotFoundException(`Foto ${id} no encontrada`);
    }

    const esAdmin = usuario.rol === Rol.ADMIN;
    const esUsuario = foto.usuario?.id === usuario.sub;

    if (!esUsuario && !esAdmin) {
      throw new ForbiddenException('No tienes permiso para editar esta foto');
    }

    Object.assign(foto, datos);

    if (albumId !== undefined) {
      foto.album = albumId ? ({ id: albumId } as Foto['album']) : null;
    }

    if (etiquetas) {
      foto.etiquetas = await this.buscarOCrearEtiquetas(etiquetas);
    }

    await this.fotosRepo.save(foto);
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    const foto = await this.findOne(id);
    await this.fotosRepo.remove(foto);
  }
}