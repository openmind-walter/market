import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance } from 'axios';
import { LoggerService } from 'src/common/logger.service';
import { UserSession } from 'src/models/session';
import { BetStatus } from 'src/models';
import { SbOrderService } from 'src/sb/sb.order.service';
import { OrderMarket } from 'src/models/orderMarket';
import { mapToOrderMarketDto, OrderMarketDto } from '../dto/orderMarket.dto';
import { CurrentOrder } from 'src/models/currentOrder';


@Injectable()
export class OrderService {
  bf_rest_SERVER_URL = 'BF_REST_SERVER_URL'


  constructor(
    @Inject('AXIOS_POOL_INSTANCE') private readonly axios: AxiosInstance,
    private configService: ConfigService,
    private logger: LoggerService,
    private sbOrderService: SbOrderService,

  ) {}


  async getlistCurrentOrders(marketIds: string, userSession: UserSession) {
    try {

      const url = `${this.configService.get(this.bf_rest_SERVER_URL)}/bf/current-order/${userSession?.session_id}`;
      const params = { marketIds };
      const response = await this.axios.get(url, { params });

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
  let bfOrders= [];
  let sbOrders=[];

  const params = { eventIds, marketIds, eventTypeIds, locale, getFromSource };
  const url = `${this.configService.get(this.bf_rest_SERVER_URL)}/bf/current-user-order/${userSession?.session_id}`;

  
  try {
    const bfResponse = await axios.get(url, { params });
    bfOrders = Array.isArray(bfResponse?.data?.data) ? bfResponse.data.data : [];
  } catch (error) {
    this.logger.error(`Failed to fetch Betfair orders: ${error.message}`,OrderService.name);
  }

  // Fetch SB orders
  try {
    sbOrders = await this.sbOrderService.getSBPendingBets(
      userSession?.session_id,
      userSession?.session_domain_id,
      eventIds,
      marketIds,
      eventTypeIds
    );
  } catch (error) {
    this.logger.error(`Failed to fetch SB orders: ${error.message}`,OrderService.name);
  }

  return [...bfOrders, ...sbOrders].sort(
    (a, b) => Number(b?.customerOrderRef) - Number(a?.customerOrderRef)
  );
}



  async getListOfMarketBook(marketIds) {

    try {

      const url = `${this.configService.get(this.bf_rest_SERVER_URL)}/bf/list-market-book`;
      const params = { marketIds };
      const response = await this.axios.get(url, { params });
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
      const response = await this.axios.get(url, { params });
      return response.data?.data;
    } catch (error) {
      this.logger.error(
        `get Settled Order: ${error}`,
        OrderService.name,
      );
      return []
    }

  }



  
}














