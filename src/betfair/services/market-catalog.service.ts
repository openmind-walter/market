import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { LoggerService } from 'src/common';
import * as http from 'http';
import axios, { AxiosInstance } from 'axios';
import { MarketCatalogue, MarketEvent } from 'src/models';

@Injectable()
export class MarketCatalogService {
  private axiosInstance: AxiosInstance;

  constructor(
    private configService: ConfigService,
    private logger: LoggerService
  ) {

    this.axiosInstance = axios.create({
      httpAgent: new http.Agent({
        keepAlive: true,
        maxSockets: 100,
        maxFreeSockets: 50,
        timeout: 5000,
      }),
    });
  }
  bf_rest_SERVER_URL = 'BF_REST_SERVER_URL'



  async getMarketByEventType(eventTypeId: string) {
    try {

      const url = `${this.configService.get(this.bf_rest_SERVER_URL)}/bf/event-type-markets/${eventTypeId}`
      const response = await this.axiosInstance.get(url);
      return response.data?.data;


    } catch (error) {
      this.logger.error(
        `get Market By Event Type : ${error}`,
        MarketCatalogService.name,
      );
    }

  }

  async getMarketByEvent(eventId: string, locale?: string) {
    try {
      const url = `${this.configService.get(this.bf_rest_SERVER_URL)}/bf/event-markets/${eventId}`
      const params = { locale }
      const response = await this.axiosInstance.get(url, { params });
      return response.data?.data;
    } catch (error) {
      this.logger.error(
        `get Market By Event Type : ${error}`,
        MarketCatalogService.name,
      );
    }

  }


  async getEventsByEventType(eventTypeId): Promise<MarketEvent[]> {
    try {
      const url = `${this.configService.get(this.bf_rest_SERVER_URL)}/bf/event-type-events/${eventTypeId}`
      const response = await this.axiosInstance.get(url);
      return response.data?.data as MarketEvent[];
    } catch (error) {
      this.logger.error(
        `get Market By Event Type : ${error}`,
        MarketCatalogService.name,
      );
    }


  }

  async getInPlayMarkets(eventTypeIds, locale?: string, maxResults = 100) {
    try {
      const url = `${this.configService.get(this.bf_rest_SERVER_URL)}/bf/in-play-markets`
      const params = { eventTypeIds, locale, maxResults }
      const response = await this.axiosInstance.get(url, { params });
      return response.data?.data;
    } catch (error) {
      this.logger.error(
        `get in play markets : ${error}`,
        MarketCatalogService.name,
      );
    }
  }


  async getSportsMatchOddsAndWinHighlights(marketsFilter) {
    const { maxResults, locale, marketStartTimeTo, sportsId } = marketsFilter;
    try {
      const params = {
        maxResults,
        locale,
        marketStartTimeTo,
        sportsId,
      };
      const url = `${this.configService.get(this.bf_rest_SERVER_URL)}/bf/sportsMatchOddsAndWinHighlights`
      const response = await this.axiosInstance.get(url, { params });
      return response.data?.data;


    } catch (error) {
      this.logger.error(
        `Error get Sports Match Odds And Win Highlights : ${error}`,
        MarketCatalogService.name,
      );
    }
  }


  /**
   * Retrieves the market catalogue for aspecific market IDs.
   *
   * @param marketIds The IDs of the market.
   * @param locale Optional. The locale of the market.
   * @returns The market catalogue for the specified market ID.
   */
  async getMarkets(marketIds: string[], local?) {
    try {
      const url = `${this.configService.get(this.bf_rest_SERVER_URL)}/bf/market_status`
      const params = { ids: marketIds.join(','), local };
      const response = await this.axiosInstance.get(url, { params });
      return response?.data?.data ? response.data?.data : [];
    } catch (error) {
      this.logger.error(`Get  Markets : ${error}`, MarketCatalogService.name);
    }
  }


  async getMatchOddsMarketByEventType(eventTypeId, maxResults, locale?: string) {
    try {
      const params = { maxResults, locale };
      const url = `${this.configService.get(this.bf_rest_SERVER_URL)}/bf/match-odds-markets/${eventTypeId}`
      const response = await this.axiosInstance.get(url, { params });
      return response.data?.data  as MarketCatalogue[];
    }
    catch (error) {
      this.logger.error(`get MatchOddsMarket By Event Type: ${error}`, MarketCatalogService.name);
    }

  }
  async getTodayMarkets(eventTypeIds, locale?: string, maxResults = 100) {
    try {
      const url = `${this.configService.get(this.bf_rest_SERVER_URL)}/bf/today-markets`
      const params = { eventTypeIds, locale, maxResults }
      const response = await this.axiosInstance.get(url, { params });
      return response.data?.data;

    }
    catch (error) {
      this.logger.error(`get today tomorrow markets: ${error}`, MarketCatalogService.name);
    }


  }



  async getTomorrowMarkets(eventTypeIds, locale?: string, maxResults = 100) {
    try {
      const url = `${this.configService.get(this.bf_rest_SERVER_URL)}/bf/tomorrow-markets`
      const params = { eventTypeIds, locale, maxResults }
      const response = await this.axiosInstance.get(url, { params });
      return response.data?.data;

    }
    catch (error) {
      this.logger.error(`get today tomorrow markets: ${error}`, MarketCatalogService.name);
    }


  }

  async getNextRace(eventTypeId, locale?: string) {
    try {
      const params = { locale }
      const url = `${this.configService.get(this.bf_rest_SERVER_URL)}/bf/next-race/${eventTypeId}`
      const response = await this.axiosInstance.get(url, { params });
      return response.data?.data;
    } catch (error) {
      this.logger.error(`get  next race: ${error}`, MarketCatalogService.name);
    }

  }


  async getCurrencyRate(targetCurrency: string): Promise<any> {
    try {
      const url = `${this.configService.get(this.bf_rest_SERVER_URL)}/bf/currency/${targetCurrency}`
      const response = await this.axiosInstance.get(url);
      return response.data?.data;
    } catch (error) {
      this.logger.error(`get currency rate: ${error}`, MarketCatalogService.name);
    }
  }


}