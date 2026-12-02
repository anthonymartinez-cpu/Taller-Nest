import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { TypeOrmExceptionFilter } from './common/typeorm-exception.filter.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix('api');

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // Elimina propiedades que no estén declaradas en el DTO
      forbidNonWhitelisted: true, // Responde 400 si envían campos extra no permitidos
      transform: true, // Transforma payloads y query params según los tipos/decoradores del DTO
    }),
  );
  
  app.useGlobalFilters(new TypeOrmExceptionFilter());

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();