

import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { LoggerService } from 'src/common/logger.service';
import configuration from 'src/configuration';
import { BookmakerData } from 'src/models/bookmaker';
import { RedisMultiService } from 'src/redis/redis.multi.service';
import { CachedKeys } from 'src/utlities';


@Injectable()
export class BookMakerService {

  constructor(
    private logger: LoggerService,
    private configService: ConfigService,
    private readonly redisMutiService: RedisMultiService) { }


  async getBookMakerEvent(eventId: string) {
    try {
      const bookMakerData = await this.getExitBookMakerMarket(eventId);
      if (bookMakerData) return bookMakerData;
      const bookMakerEvent = await axios.get(`${this.configService.get('SB_REST_SERVER_URL')}/sb/bm/event/${eventId}`);
      return (bookMakerEvent?.data?.message == "Success") ? bookMakerEvent?.data?.data : null
    }
    catch (error) {
      this.logger.error(`Get book maker event: ${error.message}`, BookMakerService.name);

    }
  }

  async getExitBookMakerMarket(eventId: string): Promise<BookmakerData> {
    try {
      const bookMkaerData = await this.redisMutiService.get(configuration.redis.client.clientBackEnd,
        CachedKeys.getBookMakerEvent(eventId));

      if (bookMkaerData) {
        return JSON.parse(bookMkaerData);
      }
    }
    catch (err) {
      this.logger.error(`Get  exist book maker event: ${err.message}`, BookMakerService.name);
    }
  }




}
