import {Column, Entity, ManyToMany,  ManyToOne,  PrimaryGeneratedColumn}
from 'typeorm';
import { Foto } from './foto.entity.js'
import { Album } from '../../albumes/entities/album.entity.js';

@Entity('etiquetas')
export class Etiqueta{
    @PrimaryGeneratedColumn()
    id:number;

    @Column({length: 30, unique: true})
    texto: string;

    @ManyToMany(()=> Foto, (foto)=> foto.etiquetas)
    fotos: Foto[];

    @ManyToOne(() => Album, (album) => album.fotos, { onDelete: 'SET NULL' })
    album: Album | null;
}