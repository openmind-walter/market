import { Module } from '@nestjs/common';
import { RedisModule } from 'src/redis/redis.module';
import { FancyService } from './fancy.service';
import { LoggerService } from 'src/common/logger.service';
import { BookMakerService } from './bookmaker.service';
import { SbController } from './sb.controller';
import { SbOrderService } from './sb.order.service';


@Module({
    imports: [RedisModule],
    providers: [LoggerService, FancyService, BookMakerService, SbOrderService],
    controllers: [SbController],
    exports: [SbOrderService]
})
export class SbModule { }
