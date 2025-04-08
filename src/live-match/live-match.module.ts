import { Module } from '@nestjs/common';
import { LiveMatchService } from './live-match.service';
import { RedisModule } from 'src/redis/redis.module';
import { LoggerService } from 'src/common';
import { LiveMatchController } from './live-match.controller';

@Module({
  imports: [RedisModule],
  providers: [LoggerService, LiveMatchService],
  controllers: [LiveMatchController],

})
export class LiveMatchModule { }
