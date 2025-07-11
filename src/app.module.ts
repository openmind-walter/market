import { MiddlewareConsumer, Module, RequestMethod } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { SentryModule } from '@sentry/nestjs/setup';
import { SentryGlobalFilter } from '@sentry/nestjs/setup';
import { AppController } from './app.controller';
import { BetfairModule } from './betfair/betfair.module';
import { LoggerService } from './common';
import { AuthMiddleware } from './common/forward.middleware';
import { SbModule } from './sb/sb.module';
import { ManualBmFancyModule } from './mn-bm-fancy/mn-bm-fancy.module';
import { LiveMatchModule } from './live-match/live-match.module';

@Module({
  providers: [
    {
      provide: APP_FILTER,
      useClass: SentryGlobalFilter,
    },
    LoggerService,
  ],
  imports: [
    SentryModule.forRoot(),
    ConfigModule.forRoot({ isGlobal: true }),
    BetfairModule,
    SbModule,
    ManualBmFancyModule,
    LiveMatchModule,
  ],
  controllers: [AppController],
})
export class AppModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(AuthMiddleware)
      .forRoutes({ path: '*', method: RequestMethod.ALL });
  }
}
