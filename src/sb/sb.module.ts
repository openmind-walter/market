import { Module } from '@nestjs/common';
import { RedisModule } from 'src/redis/redis.module';
import { FanancyController } from './fancy.controller';
import { FancyService } from './fancy.service';

import { LoggerService } from 'src/common/logger.service';
import { BookMakerController } from './bookmaker.controller';
import { BookMakerService } from './bookmaker.service';


@Module({
    imports: [RedisModule],
    providers: [LoggerService, FancyService, BookMakerService],
    controllers: [
        FanancyController, BookMakerController],
})
export class SbModule { }
