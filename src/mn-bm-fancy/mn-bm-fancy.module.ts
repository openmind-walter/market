import { Module } from '@nestjs/common';
import { MnBmFancyController } from './manual-bm-fancy.controller';
import { ManualMarketService } from './services/manual.market.service';
import { LoggerService } from 'src/common';
import { ManualBookmakerService } from './services/manual.bm.service';
import { ManaulBmController } from './manual-bm.controller';

@Module({
  controllers: [MnBmFancyController, ManaulBmController],
  providers: [ManualMarketService, ManualBookmakerService, LoggerService,]
})
export class ManualBmFancyModule { }
