import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { LoggerService } from 'src/common';
import axios, { AxiosInstance } from 'axios';
import { MarketCatalogue, MarketEvent } from 'src/models';
import { mapToOrderMarketDto } from '../dto/orderMarket.dto';
import { OrderMarket } from 'src/models/orderMarket';

@Injectable()
export class MarketCatalogService {
  private axiosInstance: AxiosInstance;

  constructor(
    @Inject('AXIOS_POOL_INSTANCE') private readonly axios: AxiosInstance,
    private configService: ConfigService,
    private logger: LoggerService,

  ) {


  }
  bf_rest_SERVER_URL = 'BF_REST_SERVER_URL'



  async getMarketByEventType(eventTypeId: string) {
    try {

      const url = `${this.configService.get(this.bf_rest_SERVER_URL)}/bf/event-type-markets/${eventTypeId}`
      const response = await this.axios.get(url);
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
      const response = await this.axios.get(url, { params });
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
      const response = await this.axios.get(url);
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
      const response = await this.axios.get(url, { params });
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
      const response = await this.axios.get(url, { params });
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
  async getMarketsStatus(marketIds: string[], local?) {
    try {
      if (!Array.isArray(marketIds) || marketIds?.length == 0) return [];
      const url = `${this.configService.get(this.bf_rest_SERVER_URL)}/bf/market_status`
      const params = { ids: marketIds.join(','), local };
      const response = await this.axios.get(url, { params });
      return response?.data?.data ? response.data?.data : [];
    } catch (error) {
      this.logger.error(`Get  Markets : ${error}`, MarketCatalogService.name);
    }
  }


  async getMatchOddsMarketByEventType(eventTypeId, maxResults, locale?: string) {
    try {
      const params = { maxResults, locale };
      const url = `${this.configService.get(this.bf_rest_SERVER_URL)}/bf/match-odds-markets/${eventTypeId}`
      const response = await this.axios.get(url, { params });
      return response.data?.data as MarketCatalogue[];
    }
    catch (error) {
      this.logger.error(`get MatchOddsMarket By Event Type: ${error}`, MarketCatalogService.name);
    }

  }
  async getTodayMarkets(eventTypeIds, locale?: string, maxResults = 100) {
    try {
      const url = `${this.configService.get(this.bf_rest_SERVER_URL)}/bf/today-markets`
      const params = { eventTypeIds, locale, maxResults }
      const response = await this.axios.get(url, { params });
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
      const response = await this.axios.get(url, { params });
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
      const response = await this.axios.get(url, { params });
      return response.data?.data;
    } catch (error) {
      this.logger.error(`get  next race: ${error}`, MarketCatalogService.name);
    }

  }


  async getCurrencyRate(targetCurrency: string): Promise<any> {
    try {
      const url = `${this.configService.get(this.bf_rest_SERVER_URL)}/bf/currency/${targetCurrency}`
      const response = await this.axios.get(url);
      return response.data?.data;
    } catch (error) {
      this.logger.error(`get currency rate: ${error}`, MarketCatalogService.name);
    }
  }


  /**
   * Retrieves order markets for the given market IDs.
   * If some markets are not found, fetches their status as fallback.
   * @param marketIds Array of market IDs to fetch.
   * @returns Array containing [marketsStatus, orderMarketsDto]
   */
  async fetchOrderMarkets(marketIds: string[]) {
    const joinedMarketIds = marketIds?.join(",");
    const apiUrl = `${process.env.API_SERVER_URL}/v1/api/get_market`;
    try {
      const marketResponse = await axios.post(apiUrl, { MARKET_IDS: joinedMarketIds });

      const orderMarkets: OrderMarket[] = marketResponse?.data.status == 'ok'
        ? marketResponse?.data?.result as OrderMarket[]
        : [];
      const foundMarketIds = orderMarkets.map(m => m.MARKETID);
      const missingMarketIds = marketIds.filter(id => !foundMarketIds.includes(id));

      const missingMarketsStatus = missingMarketIds?.length > 0 ? await this.getMarketsStatus(missingMarketIds) : [];
      return [...missingMarketsStatus, ...mapToOrderMarketDto(orderMarkets)];
    } catch (error) {
      this.logger.error(
        `Error fetching order markets from API: ${apiUrl}, ${error.message}`,
        MarketCatalogService.name
      );
      return [];
    }
  }


}