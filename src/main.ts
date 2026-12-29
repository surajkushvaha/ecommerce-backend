import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { env } from 'process';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api')

  // Comma-separated list of allowed sites. Auth uses bearer tokens, not cookies,
  // so credentials are only enabled for an explicit list.
  const origins = env.CORS_ORIGIN?.split(',').map((o) => o.trim()).filter(Boolean);
  app.enableCors({
    origin: origins?.length ? origins : '*',
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: Boolean(origins?.length),
  });

  const config = new DocumentBuilder()
    .setTitle('API Documentation')
    .setDescription('API About Ecommerce Site')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('/api', app, document);

  await app.listen(env.SERVER_PORT || 3000);
}

bootstrap();
