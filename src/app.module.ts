import { MiddlewareConsumer, Module, RequestMethod } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { BetfairModule } from './betfair/betfair.module';
import { LoggerService } from './common';
import { AuthMiddleware } from './common/forward.middleware';
import { SbModule } from './sb/sb.module';
import { ManualBmFancyModule } from './mn-bm-fancy/mn-bm-fancy.module';
import { LiveMatchModule } from './live-match/live-match.module';




@Module({
  providers: [LoggerService],
  imports: [ConfigModule.forRoot({ isGlobal: true }), BetfairModule, SbModule, ManualBmFancyModule, LiveMatchModule],
  controllers: [AppController]
})
export class AppModule {

  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(AuthMiddleware)
      .forRoutes({ path: '*', method: RequestMethod.ALL });
  }
}
