import {Column, Entity, OneToMany, PrimaryGeneratedColumn, ManyToOne}
from 'typeorm';
import {Foto} from '../../fotos/entities/foto.entity.js'

@Entity('albumes')
export class Album{
    @PrimaryGeneratedColumn()
    id: number;

   @Column({ unique: true })
    nombre: string;

    @OneToMany(()=> Foto,(foto)=> foto.album, { onDelete: 'SET NULL' })
    fotos:Foto[]
}