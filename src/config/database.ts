import path from 'node:path';
import type { DataSourceOptions } from 'typeorm';
import { Foto } from '../fotos/entities/foto.entity.js';
import { Etiqueta } from '../fotos/entities/etiqueta.entity.js';
import { Usuario } from '../usuarios/entities/usuario.entity.js';

export function opcionesBD(env = process.env): DataSourceOptions {
  const produccion = env.NODE_ENV === 'production';
  const rootDir = process.cwd();

  return {
    type: 'postgres',
    ...(env.DATABASE_URL
      ? { url: env.DATABASE_URL, ssl: { rejectUnauthorized: false } }
      : {
          host: env.DB_HOST,
          port: Number(env.DB_PORT ?? 5432),
          username: env.DB_USER,
          password: env.DB_PASSWORD,
          database: env.DB_NAME,
        }),
    entities: [
      Foto,
      Etiqueta,
      Usuario,
      path.resolve(rootDir, 'dist/**/*.entity.js'),
    ],
    migrations: [path.resolve(rootDir, 'dist/migrations/*.js')],
    synchronize: !produccion,
    migrationsRun: produccion,
  };
}