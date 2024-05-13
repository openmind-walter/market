import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { LoggerService } from 'src/common';


import axios from 'axios';

@Injectable()
export class MarketCatalogService {
  constructor(
   private  configService:ConfigService,
    private logger: LoggerService,
  ) {}

  bf_rest_SERVER_URL='BF_REST_SERVER_URL'





  async getSportsMatchOddsAndWinHighlights(
    maxResults = 100,
    marketStartTime?: Date,
    eventTypeId?:string
  ) {
    try {
      const params = {
        maxResults,
        marketStartTime: marketStartTime ? marketStartTime.toISOString() : undefined,
        eventTypeId,
      };
      const  url=`${this.configService.get(this.bf_rest_SERVER_URL)}/bf/sportsMatchOddsAndWinHighlights`
      const response = await axios.get(url, { params });
      return response.data;


    } catch (error) {
      this.logger.error(
        `Error get Sports Match Odds And Win Highlights : ${error}`,
        MarketCatalogService.name,
      );
      throw new InternalServerErrorException(error.message);
    }
  }


  /**
   * Retrieves the market catalogue for aspecific market IDs.
   *
   * @param marketIds The IDs of the market.
   * @param locale Optional. The locale of the market.
   * @returns The market catalogue for the specified market ID.
   */
  async getMarkets(marketIds: string[]) {
    try {
         const  url=`${this.configService.get(this.bf_rest_SERVER_URL)}/bf/market_status`
         const params = {ids:marketIds.join(',')};
         console.log(params)
         const response = await axios.get(url, { params });
         return  response?.data? response.data:[];
    } catch (error) {
      this.logger.error(`Error get  Markets : ${error}`, MarketCatalogService.name);
    }
  }





}
