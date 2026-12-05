import { NestFactory } from '@nestjs/core';
import { DataSource, Repository } from 'typeorm';
import bcrypt from 'bcryptjs';
import { AppModule } from './app.module.js';
import { Foto } from './fotos/entities/foto.entity.js';
import { Etiqueta } from './fotos/entities/etiqueta.entity.js';
import { Album } from './albumes/entities/album.entity.js';
import { Rol, Usuario } from './usuarios/entities/usuario.entity.js';

async function seedAdmin(usuariosRepo: Repository<Usuario>) {
  const email = 'admin@album.com';
  const existe = await usuariosRepo.findOne({ where: { email } });

  if (!existe) {
    const passwordHash = await bcrypt.hash('Admin12345', 10);
    const admin = usuariosRepo.create({
      nombre: 'Administrador',
      email,
      password: passwordHash,
      rol: Rol.ADMIN,
    });
    await usuariosRepo.save(admin);
    console.log('✓ Admin creado: admin@album.com');
  } else {
    console.log('• Admin ya existía: admin@album.com');
  }
}

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const ds = app.get(DataSource);

  await seedAdmin(ds.getRepository(Usuario));

  await ds.query(
    'TRUNCATE fotos_etiquetas, fotos, etiquetas, albumes RESTART IDENTITY CASCADE',
  );

  const albumes = await ds
    .getRepository(Album)
    .save(['Viajes', 'Guayaquil', 'Naturaleza'].map((nombre) => ({ nombre })));

  const etiquetas = await ds
    .getRepository(Etiqueta)
    .save(
      ['playa', 'ciudad', 'noche', 'cielo', 'montaña', 'rio'].map((texto) => ({
        texto,
      })),
    );

  const azar = <T>(lista: T[]) =>
    lista[Math.floor(Math.random() * lista.length)];

  for (let i = 1; i <= 20; i++) {
    await ds.getRepository(Foto).save({
      titulo: `Foto ${i}`,
      descripcion: `Descripción de la foto ${i}`,
      calificacion: Math.round(Math.random() * 50) / 10,
      ruta: `https://picsum.photos/id/${i * 10}/600/400`,
      album: azar(albumes),
      etiquetas: [...new Set([azar(etiquetas), azar(etiquetas)])],
    });
  }

  console.log('✓ Seed completado');
  await app.close();
}

bootstrap();