import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { LoggerService } from 'src/common/logger.service';
import { UserSession } from 'src/models/session';

@Injectable()
export class OrderService {
  bf_rest_SERVER_URL = 'BF_REST_SERVER_URL'
  constructor(
    private configService: ConfigService,
    private logger: LoggerService
  ) { }


  async getlistCurrentOrders(marketIds: string, userSession: UserSession) {
    try {

      const url = `${this.configService.get(this.bf_rest_SERVER_URL)}/bf/current-order/${userSession?.session_id}`;
      const params = { marketIds };
      const response = await axios.get(url, { params });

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



  async getlistCurrentOrdersOfUser(userSession: UserSession, eventIds?: string, marketIds?, eventTypeIds?, locale?) {
    try {

      const url = `${this.configService.get(this.bf_rest_SERVER_URL)}/bf/current-user-order/${userSession?.session_id}`;
      const params = { eventIds, marketIds, eventTypeIds, locale };
      const response = await axios.get(url, { params });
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




}














