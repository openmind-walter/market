import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { LoggerService } from 'src/common/logger.service';
import { BetfairController } from './betfair.controller';

import { NavigationController } from './navigation.controller';
import { MarketCatalogService } from './services/market-catalog.service';
import { NavigationService } from './services/navigation.service';


@Module({
  imports: [HttpModule,],
  providers: [
    MarketCatalogService,
    NavigationService,
    LoggerService,
  ],
  controllers: [BetfairController,NavigationController],
})
export class BetfairModule {}
