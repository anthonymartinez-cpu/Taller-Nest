import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitSchema1796529851637 implements MigrationInterface {
  name = 'InitSchema1796529851637';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DO $$ BEGIN
        CREATE TYPE "public"."usuarios_rol_enum" AS ENUM ('admin', 'usuario');
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "usuarios" (
        "id" SERIAL NOT NULL,
        "nombre" character varying(80) NOT NULL,
        "email" character varying NOT NULL,
        "password" character varying NOT NULL,
        "rol" "public"."usuarios_rol_enum" NOT NULL DEFAULT 'usuario',
        "creadoEn" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "UQ_usuarios_email" UNIQUE ("email"),
        CONSTRAINT "PK_usuarios_id" PRIMARY KEY ("id")
      );
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "albumes" (
        "id" SERIAL NOT NULL,
        "nombre" character varying NOT NULL,
        CONSTRAINT "UQ_albumes_nombre" UNIQUE ("nombre"),
        CONSTRAINT "PK_albumes_id" PRIMARY KEY ("id")
      );
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "etiquetas" (
        "id" SERIAL NOT NULL,
        "nombre" character varying NOT NULL,
        CONSTRAINT "PK_etiquetas_id" PRIMARY KEY ("id")
      );
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "fotos" (
        "id" SERIAL NOT NULL,
        "titulo" character varying(100) NOT NULL,
        "descripcion" text,
        "calificacion" real NOT NULL DEFAULT 0,
        "ruta" character varying NOT NULL,
        "fotografo" character varying,
        "creadoEn" TIMESTAMP NOT NULL DEFAULT now(),
        "actualizadoEn" TIMESTAMP NOT NULL DEFAULT now(),
        "album_id" integer,
        "usuario_id" integer,
        CONSTRAINT "PK_fotos_id" PRIMARY KEY ("id"),
        CONSTRAINT "FK_fotos_album" FOREIGN KEY ("album_id")
          REFERENCES "albumes"("id") ON DELETE SET NULL ON UPDATE NO ACTION,
        CONSTRAINT "FK_fotos_usuario" FOREIGN KEY ("usuario_id")
          REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE NO ACTION
      );
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "fotos_etiquetas" (
        "foto_id" integer NOT NULL,
        "etiqueta_id" integer NOT NULL,
        CONSTRAINT "PK_fotos_etiquetas" PRIMARY KEY ("foto_id", "etiqueta_id"),
        CONSTRAINT "FK_fotos_etiquetas_foto" FOREIGN KEY ("foto_id")
          REFERENCES "fotos"("id") ON DELETE CASCADE ON UPDATE CASCADE,
        CONSTRAINT "FK_fotos_etiquetas_etiqueta" FOREIGN KEY ("etiqueta_id")
          REFERENCES "etiquetas"("id") ON DELETE CASCADE ON UPDATE CASCADE
      );
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS "fotos_etiquetas";`);
    await queryRunner.query(`DROP TABLE IF EXISTS "fotos";`);
    await queryRunner.query(`DROP TABLE IF EXISTS "etiquetas";`);
    await queryRunner.query(`DROP TABLE IF EXISTS "albumes";`);
    await queryRunner.query(`DROP TABLE IF EXISTS "usuarios";`);
    await queryRunner.query(`DROP TYPE IF EXISTS "public"."usuarios_rol_enum";`);
  }
}