import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { LoggerService } from 'src/common/logger.service';
import { BetfairController } from './betfair.controller';
import { NavigationController } from './navigation.controller';
import { MarketCatalogService } from './services/market-catalog.service';
import { NavigationService } from './services/navigation.service';
import { OrderService } from './services/order.service';
import { SbModule } from 'src/sb/sb.module';
import { AxiosPoolProvider } from 'src/common/axios-pool.provider';


@Module({
  imports: [HttpModule,SbModule],
  providers: [
    MarketCatalogService,
    NavigationService,
    LoggerService,
    OrderService,
    AxiosPoolProvider
  ],
  controllers: [BetfairController, NavigationController,],
  exports: [MarketCatalogService]
})
export class BetfairModule { }
