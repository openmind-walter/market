import { Injectable } from '@nestjs/common';
import { LoggerService } from 'src/common/logger.service';
import configuration from 'src/configuration';
import { BookmakerMarket, BookmakerRunnerStaus, BookmakerStaus, BookmakerType } from 'src/models/bookmaker';
import { RedisMultiService } from 'src/redis/redis.multi.service';
import { CachedKeys } from 'src/utlities';

const { sbHashKey, sb_service_id, bf_bm_service_id, mn_service_id, mnHashKey } = configuration;

@Injectable()
export class BookMakerService {

  constructor(
    private logger: LoggerService,
    private readonly redisMutiService: RedisMultiService) { }


  async getBookMakerEvent(eventId: string, wl, filterOutClosedMarket = false, skipAutoBF?: boolean) {
    try {
      const client = configuration.redis.client.clientdragonfly;
      const sbField = CachedKeys.getBookMakerHashField(eventId, wl, sb_service_id, '');
      const bfField = CachedKeys.getBookMakerHashField(eventId, wl, bf_bm_service_id, '');
      const mnField = CachedKeys.getMaualMarketHashField(eventId, wl, mn_service_id, '');

      const [cachedSB, cachedBF, cachedMN] = await Promise.all([
        this.redisMutiService.hGetStartWith(client, sbHashKey, sbField) as Promise<BookmakerMarket[]>,
        !skipAutoBF ? this.redisMutiService.hGetStartWith(client, sbHashKey, bfField) as Promise<BookmakerMarket[]> : [],
        this.redisMutiService.hGetStartWith(client, mnHashKey, mnField) as Promise<BookmakerMarket[]>,
      ]);

      const sbBM = this.processBookmakerData(cachedSB, filterOutClosedMarket, wl);
      const sbBF = this.processBookmakerData(cachedBF, filterOutClosedMarket, wl);
      const mnMarket = this.processBookmakerData(cachedMN, filterOutClosedMarket, wl);
      return [...mnMarket, ...sbBM, ...sbBF];
    } catch (error) {
      this.logger.error(
        `Error fetching bookmaker event for eventId: ${eventId} - ${error.message}`,
        BookMakerService.name
      );
    }
  }

  private processBookmakerData(bookmakerData: BookmakerMarket[]
    , filterOutClosedMarket: boolean, whiteLabelId: number): BookmakerMarket[] {
    if (!bookmakerData?.length) return [];

    let filteredMarkets = bookmakerData;

    if (whiteLabelId != 0)
      filteredMarkets = filteredMarkets.filter(market => market?.isVeiled != 1);

    if (!filteredMarkets.length) return [];
    const sortedMarkets = this.sortBookmakers(filteredMarkets);
    let processedMarkets = this.processSettledRunnersBMMarket(sortedMarkets);

    if (!process.env.API_SERVER_URL?.includes('dev'))
      processedMarkets = processedMarkets.filter(market => market?.type !== BookmakerType.TO_WIN_THE_TOSS);

    if (filterOutClosedMarket) {
      return processedMarkets.filter(market => market.status !== BookmakerStaus.CLOSED);
    }

    return processedMarkets;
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


  private sortBookmakers(bookmakers: BookmakerMarket[]) {
    const order = [
      BookmakerType.MATCH_ODDS,
      BookmakerType.TO_WIN_THE_TOSS,
      BookmakerType.MINI_BOOKMAKER,
      BookmakerType.EXTRA_BOOKMAKER
    ];

    return bookmakers.sort((a, b) => {
      const indexA = order.indexOf(a.type);
      const indexB = order.indexOf(b.type);
      const adjustedIndexA = indexA == -1 ? order.length : indexA;
      const adjustedIndexB = indexB == -1 ? order.length : indexB;
      return adjustedIndexA - adjustedIndexB;
    });
  }


}
