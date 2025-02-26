import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { LatencyInterceptor } from './common/latency.interceptor';
import * as compression from 'compression';
import helmet from 'helmet';
async function bootstrap() {
  const app = true ? await NestFactory.create(AppModule) :
    await NestFactory.create(AppModule, { logger: false });

  const config = new DocumentBuilder()
    .setTitle('Market')
    .setVersion('1.0')
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);
  app.useGlobalInterceptors(new LatencyInterceptor());
  app.use(helmet());
  app.use(compression());
  app.enableCors();
  await app.listen(process.env.SERVER_PORT);
}
bootstrap();
