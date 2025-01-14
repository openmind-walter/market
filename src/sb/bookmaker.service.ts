import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { LoggerService } from 'src/common/logger.service';
import configuration from 'src/configuration';
import { BookmakerData } from 'src/models/bookmaker';
import { UserSession } from 'src/models/session';
import { RedisMultiService } from 'src/redis/redis.multi.service';
import { CachedKeys } from 'src/utlities';
import { BookmakerWLDto } from './dto/wl.bm.dto';

const { sbHashKey } = configuration;
const SERVICE_ID = 'SB001'
const BOOKMARKER_REDIS_FIELD = "bookmaker_ids"
@Injectable()
export class BookMakerService {

  constructor(
    private logger: LoggerService,
    private configService: ConfigService,
    private readonly redisMutiService: RedisMultiService) { }


  async getBookMakerEvent(eventId: string, userSession: UserSession) {
    try {
      const field = CachedKeys.getBookMakerHashField(eventId, userSession?.session_domain_id,SERVICE_ID, '');
      const cachedBookMakerData = await this.redisMutiService.hGetStartWith(configuration.redis.client.clientdragonfly, sbHashKey, field);

      return cachedBookMakerData

      // if (cachedBookMakerData) return await this.filterWLBookmakers(cachedBookMakerData, userSession);
      // const apiUrl = `${this.configService.get('SB_REST_SERVER_URL')}/sb/bm/event/${eventId}`;
      // const response = await axios.get(apiUrl);
      // const isSuccess = response?.data?.message == "Success";
      // const apiBookMakerData = response?.data?.data;
      // if (isSuccess && apiBookMakerData) {
      //   return await this.filterWLBookmakers(apiBookMakerData, userSession);
      // }
      // return [];
    } catch (error) {
      this.logger.error(
        `Error fetching bookmaker event for eventId: ${eventId} - ${error.message}`,
        BookMakerService.name
      );
    }
  }

  async getCahedBookMakerMarket(eventId: string): Promise<BookmakerData[]> {
    try {
      const bookMkaerData = await this.redisMutiService.get(configuration.redis.client.clientdragonfly,
        CachedKeys.getBookMakerEvent(eventId));
      if (bookMkaerData) {
        return JSON.parse(bookMkaerData) as BookmakerData[];
      }
    }
    catch (err) {
      this.logger.error(`Get cahed book maker event: ${err.message}`, BookMakerService.name);
    }
  }


  private async getWhiteLabeBookMaker(domainName: string): Promise<BookmakerWLDto> {
    try {
      if (!domainName) return null;
      const redisResponse = await this.redisMutiService.hGet(
        configuration.redis.client.clientFrontEnd, domainName, BOOKMARKER_REDIS_FIELD);
      if (redisResponse) return JSON.parse(redisResponse) as BookmakerWLDto;
      const apiUrl = `${this.configService.get('SB_REST_SERVER_URL')}/sb/bm/white-label-bookmaker/${domainName}`;
      const { data } = await axios.get(apiUrl);
      if (data?.message == "Success") return data?.data as BookmakerWLDto;
      return null;
    } catch (error) {
      this.logger.error(
        `Error fetching white label's bookmaker for domain '${domainName}': ${error.message}`,
        BookMakerService.name
      );
    }
  }

  private async filterWLBookmakers(
    bookmakerDataList: BookmakerData[],
    userSession: UserSession

  ): Promise<BookmakerData[]> {
    try {
      if (!userSession) {
        this.logger.error(
          `Error  for filter WL bookmakers UserSession  not  found `,
          BookMakerService.name
        );
      }
      const { session_domain_name, session_domain_id } = userSession;
      const whiteLabelData = await this.getWhiteLabeBookMaker(session_domain_name);

      if (!whiteLabelData) {
        const notFoundBm = bookmakerDataList.map(bookmaker => bookmaker.providerId);
        this.saveWL_BM(session_domain_id, notFoundBm);
        return bookmakerDataList;
      }

      const { active_bookmakers, inactive_bookmakers } = whiteLabelData;
      const notFoundBm: string[] = [];
      const filteredBookmakers = bookmakerDataList.filter(bookmaker => {
        if (inactive_bookmakers.includes(bookmaker.providerId)) {
          return false;
        }
        if (active_bookmakers.includes(bookmaker.providerId)) {
          return true;
        } else {
          notFoundBm.push(bookmaker.providerId);
          return true;
        }
      });
      this.saveWL_BM(session_domain_id, notFoundBm);
      return filteredBookmakers;

    } catch (error) {
      this.logger.error(
        `Error filter WL bookmakers '${userSession?.session_domain_name}': ${error.message}`,
        BookMakerService.name
      );
    }
  }





  private async saveWL_BM(session_domain_id, bookMakerIds: string[]) {
    try {
      if (!session_domain_id || bookMakerIds?.length == 0) return;
      const apiUrl = `${this.configService.get('SB_REST_SERVER_URL')}/sb/bm/white-label-bookmaker`;
      await axios.post(apiUrl, { white_label_id: session_domain_id, bookMakerIds });
    } catch (error) {
      this.logger.error(
        `Error saving white label's bookmaker for domain  id '${session_domain_id}': ${error.message}`,
        BookMakerService.name
      );
    }
  }
}
