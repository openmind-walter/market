import { RedisModule } from 'src/redis/redis.module';
import { FanancyController } from './fanancy.controller';
import { FancyService } from './fancy.service';
import { Module } from '@nestjs/common';

import { LoggerService } from 'src/common/logger.service';


@Module({
    imports: [RedisModule],
    providers: [LoggerService, FancyService],
    controllers: [
        FanancyController],
})
export class FancyModule { }
