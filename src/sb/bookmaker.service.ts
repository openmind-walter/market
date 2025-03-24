import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { LoggerService } from 'src/common/logger.service';
import configuration from 'src/configuration';
import { BookmakerMarket, BookmakerRunnerStaus, BookmakerStaus } from 'src/models/bookmaker';
import { RedisMultiService } from 'src/redis/redis.multi.service';
import { CachedKeys } from 'src/utlities';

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
           const enabledBookmakers= cachedBookMakerData?.length > 0 ?this.getEnabledBookmakers(cachedBookMakerData):[];
      return  enabledBookmakers?.length > 0 ? (filerOutClosedMarket ? this.processSettledRunnersBMMarket(enabledBookmakers)
        ?.filter(booKmaker => booKmaker.status != BookmakerStaus.CLOSED) :
        this.processSettledRunnersBMMarket(enabledBookmakers)) : [];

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


  getEnabledBookmakers(booKmakers: BookmakerMarket[]) {
    return booKmakers.filter(bm => bm?.type == "MATCH_ODDS")

  }

}
