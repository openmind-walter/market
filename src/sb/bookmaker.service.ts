import { Injectable } from '@nestjs/common';
import { LoggerService } from 'src/common/logger.service';
import configuration from 'src/configuration';
import { BookmakerMarket, BookmakerRunnerStaus, BookmakerStaus } from 'src/models/bookmaker';
import { RedisMultiService } from 'src/redis/redis.multi.service';
import { CachedKeys } from 'src/utlities';

const { sbHashKey, sb_service_id, bf_bm_service_id } = configuration;

@Injectable()
export class BookMakerService {

  constructor(
    private logger: LoggerService,
    private readonly redisMutiService: RedisMultiService) { }


  async getBookMakerEvent(eventId: string, wl, filterOutClosedMarket = false) {
    try {
      const client = configuration.redis.client.clientdragonfly;
      const sbField = CachedKeys.getBookMakerHashField(eventId, wl, sb_service_id, '');
      const bfField = CachedKeys.getBookMakerHashField(eventId, wl, bf_bm_service_id, '');

      const [cachedSB, cachedBF] = await Promise.all([
        this.redisMutiService.hGetStartWith(client, sbHashKey, sbField) as Promise<BookmakerMarket[]>,
        this.redisMutiService.hGetStartWith(client, sbHashKey, bfField) as Promise<BookmakerMarket[]>
      ]);

      const sbBM = this.processBookmakerData(cachedSB, filterOutClosedMarket);
      const sbBF = this.processBookmakerData(cachedBF, filterOutClosedMarket);

      return [...sbBM, ...sbBF];
    } catch (error) {
      this.logger.error(
        `Error fetching bookmaker event for eventId: ${eventId} - ${error.message}`,
        BookMakerService.name
      );
    }
  }


  private processBookmakerData(bookmakerData: BookmakerMarket[], filterOutClosedMarket: boolean): BookmakerMarket[] {
    if (!bookmakerData?.length) return [];

    const enabledBookmakers = this.sortBookmakers(bookmakerData);
    if (!enabledBookmakers.length) return [];

    const processedMarkets = this.processSettledRunnersBMMarket(enabledBookmakers);
    return filterOutClosedMarket
      ? processedMarkets.filter(bookmaker => bookmaker.status !== BookmakerStaus.CLOSED)
      : processedMarkets;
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


 private  sortBookmakers(bookmakers: BookmakerMarket[]) {
    return bookmakers.sort((a, b) => {
      if (a.type === "MATCH_ODDS" && b.type !== "MATCH_ODDS") return -1;
      if (a.type !== "MATCH_ODDS" && b.type === "MATCH_ODDS") return 1;
      return 0;
    });
  }


}
