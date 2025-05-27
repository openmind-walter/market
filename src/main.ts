import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import * as compression from 'compression';
import helmet from 'helmet';
import { LatencyInterceptor } from './common/latency.interceptor';
async function bootstrap() {
  const app = true ? await NestFactory.create(AppModule) :
    await NestFactory.create(AppModule, { logger: false });

  const config = new DocumentBuilder()
    .setTitle('Market')
    .setVersion('1.0')
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);
  app.use(helmet());
  app.use(compression());
  app.enableCors();
    app.useGlobalInterceptors(new LatencyInterceptor());
  await app.listen(process.env.SERVER_PORT);
}
bootstrap();
