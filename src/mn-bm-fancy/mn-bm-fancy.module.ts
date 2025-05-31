import { Module } from '@nestjs/common';
import { MnBmFancyController } from './manual-bm-fancy.controller';
import { ManualMarketService } from './manual.market.service';
import { LoggerService } from 'src/common';

@Module({
  controllers: [MnBmFancyController],
  providers: [ManualMarketService, LoggerService,]
})
export class ManualBmFancyModule { }
