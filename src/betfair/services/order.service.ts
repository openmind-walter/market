import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { REQUEST } from '@nestjs/core';
import axios from 'axios';
import { LoggerService } from 'src/common/logger.service';

@Injectable()
export class OrderService {
   bf_rest_SERVER_URL='BF_REST_SERVER_URL'
  constructor(
    private  configService:ConfigService,
     private logger: LoggerService,
     @Inject(REQUEST) private readonly request: Request
   ) {}


   async getlistCurrentOrders(marketIds: string) {
    try {
 
      const headers: Record<string, string> = {};
      this.request.headers.forEach((value: string, name: string) => {
        headers[name] = value;
      });
  
      const url = `${this.configService.get(this.bf_rest_SERVER_URL)}/bf/current-order`;
      const params = { marketIds };
      const response = await axios.get(url, { headers, params });
      return response.data?.data;
    } catch (error) {
      this.logger.error(
        `get list current orders: ${error}`,
        OrderService.name,
      );
    }
  }
  



}

  












