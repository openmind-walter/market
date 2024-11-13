import { MiddlewareConsumer, Module, RequestMethod } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { BetfairModule } from './betfair/betfair.module';
import { AuthMiddleware } from './common/forward.middleware';
import { LoggerService } from './common';
import { FancyModule } from './fancy/fancy.module';



@Module({
  providers: [LoggerService],
  imports: [ConfigModule.forRoot({ isGlobal: true }), BetfairModule, FancyModule],
  controllers: [AppController]
})
export class AppModule {

  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(AuthMiddleware)
      .forRoutes({ path: '*', method: RequestMethod.ALL });
  }
}
