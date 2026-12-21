import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { createAppLogger } from './logger/logger.factory';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    bufferLogs: true,
  });
  app.useLogger(createAppLogger());
  app.setGlobalPrefix('api/afisha');
  app.enableCors();
  await app.listen(process.env.PORT ? Number(process.env.PORT) : 3000);
}
bootstrap();
