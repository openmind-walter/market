import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { LoggerService } from 'src/common/logger.service';
import configuration from 'src/configuration';
import { BookmakerMarket, BookmakerRunnerStaus, BookmakerStaus } from 'src/models/bookmaker';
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


  async getBookMakerEvent(eventId: string, wl, filerOutClosedMarket?: boolean) {
    try {
      const field = CachedKeys.getBookMakerHashField(eventId, wl, SERVICE_ID, '');
      const cachedBookMakerData =
        await this.redisMutiService.hGetStartWith(configuration.redis.client.clientdragonfly, sbHashKey, field) as BookmakerMarket[];

      return cachedBookMakerData?.length > 0 ? (filerOutClosedMarket ? this.processSettledRunnersBMMarket(cachedBookMakerData)
        ?.filter(booKmaker => booKmaker.status != BookmakerStaus.CLOSED) :
        this.processSettledRunnersBMMarket(cachedBookMakerData)) : []

    } catch (error) {
      this.logger.error(
        `Error fetching bookmaker event for eventId: ${eventId} - ${error.message}`,
        BookMakerService.name
      );
    }
  }





  private processSettledRunnersBMMarket(booKmakers: BookmakerMarket[]) {
    return booKmakers.map(bookmaker => {
      const runners = bookmaker?.runners.map(runner => {
        return (runner?.status == BookmakerRunnerStaus.LOSER || runner?.status == BookmakerRunnerStaus.WINNER) ?
          { ...runner, status: BookmakerRunnerStaus.CLOSED } : runner
      })?.sort((a, b) => a?.sort - b?.sort);
      return { ...bookmaker, runners }
    })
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
    bookmakerDataList: BookmakerMarket[],
    userSession: UserSession

  ): Promise<BookmakerMarket[]> {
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


  async getMarket(eventId: string, providerId, wl) {
    try {
      const bmMarkets = await this.getBookMakerEvent(eventId, wl);
      return bmMarkets?.find(bm => bm.providerId == providerId);
    }
    catch (error) {
      this.logger.error(`Error fetching bookmaker  maket : ${eventId},  session domain id (wl): ${wl}: ${error.message}`, BookMakerService.name);
      return null;
    }
  }
}
