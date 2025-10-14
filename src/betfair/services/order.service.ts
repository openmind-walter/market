import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance } from 'axios';
import { LoggerService } from 'src/common/logger.service';
import { UserSession } from 'src/models/session';
import { BetStatus } from 'src/models';
import { SbOrderService } from 'src/sb/sb.order.service';
import { PendingBet } from 'src/models/pending_bet';



@Injectable()
export class OrderService {
  bf_rest_SERVER_URL = 'BF_REST_SERVER_URL'


  constructor(
    @Inject('AXIOS_POOL_INSTANCE') private readonly axios: AxiosInstance,
    private configService: ConfigService,
    private logger: LoggerService,
    private sbOrderService: SbOrderService,

  ) { }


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
    let bfOrders = [];
    let sbOrders = [];

    const params = { eventIds, marketIds, eventTypeIds, locale, getFromSource };
    const url = `${this.configService.get(this.bf_rest_SERVER_URL)}/bf/current-user-order/${userSession?.session_id}`;


    try {
      const bfResponse = await axios.get(url, { params });
      bfOrders = Array.isArray(bfResponse?.data?.data) ? bfResponse.data.data : [];
      // console.log('bfOrders',userSession?.session_id,bfOrders?.length, bfOrders?.map(order => order?.customerOrderRef).join(', '));
    } catch (error) {
      this.logger.error(`Failed to fetch Betfair orders: ${error.message}`, OrderService.name);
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
      this.logger.error(`Failed to fetch SB orders: ${error.message}`, OrderService.name);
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

  async getCurrentUserOrderById(userSession: UserSession, id: string, locale: string) {
    console.log('>> getCurrentUserOrderById called with:');
    console.log(`Session ID: ${userSession?.session_id}`);
    console.log(`Order ID: ${id}`);
    console.log(`Locale: ${locale}`);

    const bet = await this.getBetFromDB(userSession?.session_id, id);
    console.log('Fetched bet from DB:', bet);

    if (!bet) {
      console.warn('No bet found for the given ID.');
      return null;
    }

    if (bet.PROVIDER === 'SB') {
      console.log('Bet provider is SB. Fetching SB-specific order details...');
      const sbBetWithMarkets = await this.sbOrderService.getSbBetWithMarket([bet], userSession.session_domain_id);
      console.log('SB bet with markets:', sbBetWithMarkets);

      return sbBetWithMarkets?.length > 0 ? sbBetWithMarkets[0] : null;
    } else if (bet.PROVIDER === 'BF') {
      console.log('Bet provider is BF. Fetching BF-specific order details...');
      const order = await this.getBfCurrentUserOrderByBet(
        userSession.session_id,
        bet,
        locale
      );
      console.log('BF orders fetched:', order);

      return order ? order : null;
    }
    console.warn('Unknown provider:', bet.PROVIDER);
    return null;
  }



  private async getBetFromDB(
    userId: string,
    id: string
  ): Promise<PendingBet | null> {
    try {
      const url = `${this.configService.get('API_SERVER_URL')}/v1/api/bf_placebet/user_pending_bet/${userId}/${id}`;
      const response = await this.axios.get(url);
      if (response?.data?.status === 'ok' && Array.isArray(response?.data?.result)) {
        if (response.data.result.length > 0)
          return response.data.result[0];
        return null;
      }
      else return null;
    } catch (error) {
      this.logger.error(`Error fetching  placebet from DB: ${error.message}`, OrderService.name);
      return null;
    }
  }

  private async getBfCurrentUserOrderByBet(
    userSessionId: string,
    bet: PendingBet,
    locale?: string,
  ): Promise<any | null> {
    const url = `${this.configService.get(this.bf_rest_SERVER_URL)}/bf/current-user-order-bet/${userSessionId}`;

    try {
      console.log(
        '[getBfCurrentUserOrderByBet] Request →',
        { userSessionId, locale, bet },
      );

      const response = await axios.post(url, bet, {
        params: { locale },
      });

      console.log(
        '[getBfCurrentUserOrderByBet] Response length →',
        Array.isArray(response?.data?.data) ? response.data.data.length : 0,
      );

      return Array.isArray(response?.data?.data) ? response.data.data[0] : null;
    } catch (error) {
      this.logger.error(
        `Failed to fetch Betfair orders by bet: ${error.message}`,
        OrderService.name,
      );
      console.error('[getBfCurrentUserOrderByBet] Error →', error?.response?.data || error.message);
      return null;
    }
  }

}