import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import { SeedService } from './seed.service';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api');
  app.enableCors({ origin: true, credentials: true });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );

  const seed = app.get(SeedService);
  await seed.ensureDemoUser();

  const port = process.env.PORT || 3000;
  await app.listen(port);
  console.log(`ShipFlow API running on http://localhost:${port}/api`);
}

bootstrap();
