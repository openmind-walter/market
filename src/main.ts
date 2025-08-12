if (process.env.SENTRY_ENABLED === 'true') {
  import('./sentry/instrument');
}
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import * as compression from 'compression';
import helmet from 'helmet';
import { isOnDev } from './utlities';

async function bootstrap() {
  const app = true
    ? await NestFactory.create(AppModule)
    : await NestFactory.create(AppModule, { logger: false });
  if(isOnDev())
  {
  const config = new DocumentBuilder()
    .setTitle('Market')
    .setVersion('1.0')
    .addBearerAuth( // ✅ Add this line for bearer token support
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT', // optional
        name: 'Authorization',
        in: 'header',
      },
      'access-token', // This name is used to reference the security scheme
    )
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);
  }

  app.use(helmet());
  app.use(compression());
  app.enableCors();
  // app.useGlobalInterceptors(new LatencyInterceptor());
  await app.listen(process.env.SERVER_PORT);
}
bootstrap();
