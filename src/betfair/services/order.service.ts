import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance } from 'axios';
import { LoggerService } from 'src/common/logger.service';
import { UserSession } from 'src/models/session';
import * as http from 'http';
import { BetStatus } from 'src/models';
import { SbOrderService } from 'src/sb/sb.order.service';
import { OrderMarket } from 'src/models/orderMarket';
import { mapToOrderMarketDto, OrderMarketDto } from '../dto/orderMarket.dto';


@Injectable()
export class OrderService {
  bf_rest_SERVER_URL = 'BF_REST_SERVER_URL'
  private axiosInstance: AxiosInstance;

  constructor(
    private configService: ConfigService,
    private logger: LoggerService,
    private sbOrderService: SbOrderService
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


  async getlistCurrentOrders(marketIds: string, userSession: UserSession) {
    try {

      const url = `${this.configService.get(this.bf_rest_SERVER_URL)}/bf/current-order/${userSession?.session_id}`;
      const params = { marketIds };
      const response = await this.axiosInstance.get(url, { params });

      return response.data?.data;
    } catch (error) {
      console.log(error)
      this.logger.error(
        `get list current orders: ${error}`,
        OrderService.name,
      );
      return []
    }
  }


  async getlistCurrentOrdersOfUser(
    userSession: UserSession,
    eventIds?: string,
    marketIds?: string,
    eventTypeIds?: string,
    locale?: string,
    getFromSource?: boolean
  ): Promise<any[]> {
    try {
      // Construct the URL for fetching Betfair orders
      const url = `${this.configService.get(this.bf_rest_SERVER_URL)}/bf/current-user-order/${userSession?.session_id}`;
      const params = { eventIds, marketIds, eventTypeIds, locale, getFromSource };
      const [bfOrdersResponse, sbOrders] = await Promise.all([
        this.axiosInstance.get(url, { params }).then(res => res.data ?? []).catch(() => []),

        this.sbOrderService.getSBPendingBets(userSession?.session_id, userSession?.session_domain_id, eventIds,
          marketIds,
          eventTypeIds).catch(() => [])
      ]);

      const bfOrders = Array.isArray(bfOrdersResponse?.data) ? bfOrdersResponse.data : [];
      return [...bfOrders, ...sbOrders]?.sort(
        (a, b) => Number(b?.customerOrderRef) - Number(a?.customerOrderRef)
      );
    } catch (error) {
      this.logger.error(
        `Error fetching current orders: ${error.message}`,
        OrderService.name
      );
      return [];
    }
  }


  async getListOfMarketBook(marketIds) {

    try {

      const url = `${this.configService.get(this.bf_rest_SERVER_URL)}/bf/list-market-book`;
      const params = { marketIds };
      const response = await this.axiosInstance.get(url, { params });
      return response.data?.data;
    } catch (error) {
      this.logger.error(
        `get list market book: ${error}`,
        OrderService.name,
      );
      return []
    }


  }

  async getSettledOrder(betIds, customerOrderRefs, bf_username, betStatus: BetStatus) {
    try {
      const url = `${this.configService.get(this.bf_rest_SERVER_URL)}/bf/settled-order`;
      const params = { betIds, customerOrderRefs, bf_username, betStatus };
      const response = await this.axiosInstance.get(url, { params });
      return response.data?.data;
    } catch (error) {
      this.logger.error(
        `get Settled Order: ${error}`,
        OrderService.name,
      );
      return []
    }

  }


  async getOrderMarkets(marketIds: string[]) :Promise<OrderMarketDto[]> {
    const MARKET_IDS = marketIds?.join(",");
    const url = `${process.env.API_SERVER_URL}/v1/api/get_market`;
    try {
      const marketResponse = await axios.post(url, { MARKET_IDS });
      if (marketResponse?.data.status != 'ok') return [];
      const orderMarkets = marketResponse?.data?.result as OrderMarket[]
      return mapToOrderMarketDto(orderMarkets);
    } catch (error) {
      this.logger.error(`Error get   order's   market from api service url: ${url}, ${error.message}`, SbOrderService.name);
    }
  }


}














