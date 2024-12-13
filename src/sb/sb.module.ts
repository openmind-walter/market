import { Module } from '@nestjs/common';
import { RedisModule } from 'src/redis/redis.module';
import { FancyService } from './fancy.service';
import { LoggerService } from 'src/common/logger.service';
import { BookMakerService } from './bookmaker.service';
import { SbController } from './sb.controller';


@Module({
    imports: [RedisModule],
    providers: [LoggerService, FancyService, BookMakerService],
    controllers: [SbController],
})
export class SbModule { }
