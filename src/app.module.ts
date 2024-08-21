import { MiddlewareConsumer, Module, RequestMethod } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { BetfairModule } from './betfair/betfair.module';
import { ForwardMiddleware } from './common/forward.middleware';


@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true }), BetfairModule],
  controllers: [AppController]
})
export class AppModule { 

  // configure(consumer: MiddlewareConsumer) {
  //   consumer
  //     .apply(ForwardMiddleware)
  //     .forRoutes({ path: '*', method: RequestMethod.ALL }); // Apply to all routes
  // }
}
