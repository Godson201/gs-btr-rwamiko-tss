import { ConsoleLogger, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import compression from 'compression';
import helmet from 'helmet';
import { AppModule } from './app.module';

// Nest's default error logger can include Prisma query values and stack traces.
class ProductionLogger extends ConsoleLogger {
  override error() { super.error('Application error'); }
  override fatal() { super.fatal('Fatal application error'); }
}

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    logger: process.env.NODE_ENV === 'production' ? new ProductionLogger({ logLevels: ['warn', 'error', 'fatal'] }) : new ConsoleLogger(),
  });
  const configService = app.get(ConfigService);

  const production = process.env.NODE_ENV === 'production';
  if (production) {
    const origin = configService.getOrThrow<string>('FRONTEND_URL');
    if (new URL(origin).protocol !== 'https:' || new URL(origin).origin !== origin ||
        configService.getOrThrow<string>('CORS_ORIGIN') !== origin ||
        configService.getOrThrow<string>('JWT_SECRET').trim().length < 32) {
      throw new Error('Check HTTPS origin, CORS and JWT settings');
    }
  }
  app.use(helmet());
  app.use(compression());
  // Only explicit media controllers may serve uploads, including legacy files.
  app.enableCors({
    origin: configService.get<string>('CORS_ORIGIN', 'http://localhost:3000'),
    credentials: true,
  });

  app.setGlobalPrefix('api');
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );

  if (!production) {
    const swaggerConfig = new DocumentBuilder()
      .setTitle('G.S BTR RWAMIKO TSS API')
      .setDescription('School Management System API')
      .setVersion('1.0')
      .addBearerAuth()
      .build();
    const document = SwaggerModule.createDocument(app, swaggerConfig);
    SwaggerModule.setup('api/docs', app, document);
  }

  const port = configService.get<number>('PORT', 3001);
  await app.listen(port);
  // eslint-disable-next-line no-console
  console.log('School API started');
}

bootstrap();
