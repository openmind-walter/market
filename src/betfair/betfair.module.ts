import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { LoggerService } from 'src/common/logger.service';
import { BetfairController } from './betfair.controller';

import { MarketCatalogService } from './services/market-catalog.service';


@Module({
  imports: [HttpModule,],
  providers: [
    MarketCatalogService,
    LoggerService,
  ],
  controllers: [BetfairController],
})
export class BetfairModule {}
