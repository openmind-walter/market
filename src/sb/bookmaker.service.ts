

import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { LoggerService } from 'src/common/logger.service';
import configuration from 'src/configuration';
import { BookmakerData } from 'src/models/bookmaker';
import { UserSession } from 'src/models/session';
import { RedisMultiService } from 'src/redis/redis.multi.service';
import { CachedKeys } from 'src/utlities';
import { ActiveBookmakerWLDto } from './dto/wl.bm.dto';

const BOOKMARKER_REDIS_FIELD = "bookmaker_ids"
@Injectable()
export class BookMakerService {

  constructor(
    private logger: LoggerService,
    private configService: ConfigService,
    private readonly redisMutiService: RedisMultiService) { }

  private filterBookmakersById(
    bookmakerDataList: BookmakerData[],
    bookmakerIds: string[]
  ): BookmakerData[] {
    console.log(bookmakerIds)
    bookmakerDataList.map(bookmaker => console.log(bookmaker.bookmaker_id))
    return bookmakerDataList.filter(bookmaker =>
      bookmakerIds.includes(bookmaker.bookmaker_id)
    );
  }

  async getBookMakerEvent(eventId: string, userSession: UserSession) {
    try {
      const bookmakerIds =   await this.getWhiteLabeBookMaker("example1.com");
      console.log("bookmakerIds", userSession?.session_domain_name, bookmakerIds)
      const cachedBookMakerData = await this.getCahedBookMakerMarket(eventId);
      if (cachedBookMakerData && bookmakerIds?.length) {
        return bookmakerIds?.length > 0
          ? this.filterBookmakersById(cachedBookMakerData, bookmakerIds)
          : cachedBookMakerData;
      }
      const apiUrl = `${this.configService.get('SB_REST_SERVER_URL')}/sb/bm/event/${eventId}`;
      const bookMakerEvent = await axios.get(apiUrl);
      console.log('book maker', bookMakerEvent?.data, this.filterBookmakersById(bookMakerEvent?.data?.data, bookmakerIds))
      if (bookMakerEvent?.data?.message == "Success") {
        const apiBookMakerData = bookMakerEvent?.data?.data;
        return bookmakerIds?.length > 0
          ? this.filterBookmakersById(apiBookMakerData, bookmakerIds)
          : apiBookMakerData;
      }
      return [];
    } catch (error) {
      this.logger.error(`Error fetching bookmaker event: ${error.message}`, BookMakerService.name);
      throw new Error('Failed to fetch bookmaker event');
    }
  }


  async getCahedBookMakerMarket(eventId: string): Promise<BookmakerData[]> {
    try {
      const bookMkaerData = await this.redisMutiService.get(configuration.redis.client.clientBackEnd,
        CachedKeys.getBookMakerEvent(eventId));
      if (bookMkaerData) {
        return JSON.parse(bookMkaerData);
      }
    }
    catch (err) {
      this.logger.error(`Get cahed book maker event: ${err.message}`, BookMakerService.name);
    }
  }


  private async getWhiteLabeBookMaker(domainName: string): Promise<string[]> {
    try {
      if (!domainName) return []
      const redisResponse = await this.redisMutiService.hGet(
        configuration.redis.client.clientFrontEnd, domainName, BOOKMARKER_REDIS_FIELD);
      if (redisResponse) return redisResponse.split(',');
      const apiUrl = `${this.configService.get('SB_REST_SERVER_URL')}/sb/bm/white-label-bookmaker/${domainName}`;
      const { data } = await axios.get(apiUrl);
      if (data?.message == "Success") {
        const activeBookmakerWL = data?.data as ActiveBookmakerWLDto;
        return activeBookmakerWL.bookmaker_ids?.map(bmId=>bmId?.trim()) || [];
      }
      return [];
    } catch (error) {
      this.logger.error(
        `Error fetching white label's bookmaker for domain '${domainName}': ${error.message}`,
        BookMakerService.name
      );
    }
  }
}
