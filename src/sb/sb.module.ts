import { Module } from '@nestjs/common';
import { RedisModule } from 'src/redis/redis.module';
import { FanancyController } from './fancy.controller';
import { FancyService } from './fancy.service';

import { LoggerService } from 'src/common/logger.service';


@Module({
    imports: [RedisModule],
    providers: [LoggerService, FancyService],
    controllers: [
        FanancyController],
})
export class SbModule { }
