import {
  Controller,
  Get,
  NotFoundException,
  Query
} from '@nestjs/common';

import { ApiTags } from '@nestjs/swagger';
import { ApiMessage, ApiResponseDto } from 'src/common';
import { GetSportsMatchOddsAndWinHighlightsQueryDto } from './dto/getMarkets';
import { MarketCatalogService } from './services/market-catalog.service';
import { MarketStatusFilter } from './dto/marketStatusFilter';

@ApiTags('Betfair')
@Controller('bf')
export class BetfairController {
  constructor(
    private marketCatalogService: MarketCatalogService,
  ) { }

    /**
   * Retrieves the market catalogue for aspecific market IDs.
   *
   * @param marketIds The IDs of the market.
   * @param locale Optional. The locale of the market.
   * @returns The market catalogue for the specified market ID.
   */
  @Get('market_status')
  async getMarkets(@Query()  marketStatusFilter:  MarketStatusFilter) {
    try {
      const idArray =  marketStatusFilter.ids ?  marketStatusFilter.ids.split(',').map((id) => id) : [];
      if (idArray.length === 0) {
        throw new NotFoundException('No valid IDs provided');
      }
      const items = await this.marketCatalogService.getMarkets(idArray,marketStatusFilter?.local);
      if (!items) {
        throw new NotFoundException(`Market with IDs not found`);
      }
      return new ApiResponseDto(ApiMessage.SUCCESS, items);
    } catch (err) {
      return new ApiResponseDto(ApiMessage.ERROR, err?.message);
    }
  }


 /**
   * Retrieves cached market catalogs from Redis.
   * @param local Locale for the request.
   * @returns A list of market catalogs.
   */

  @Get('sportsMatchOddsAndWinHighlights')
  async getSportsMatchOddsAndWinHighlights(
    @Query() dto: GetSportsMatchOddsAndWinHighlightsQueryDto,
  ) {
    try {
      const response =
        await this.marketCatalogService.getSportsMatchOddsAndWinHighlights( dto );
      return new ApiResponseDto(ApiMessage.SUCCESS, response);
    } catch (err) {
      return new ApiResponseDto(ApiMessage.ERROR, err?.message);
    }
  }



}
