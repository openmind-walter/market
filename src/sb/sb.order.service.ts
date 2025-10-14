import { Inject, Injectable } from '@nestjs/common';
import  { AxiosInstance } from 'axios';
import { SB_USER_PlaceBetDto } from 'src/betfair/dto/sbUserPlace.BetDto';
import { LoggerService } from 'src/common/logger.service';
import { PendingBet } from 'src/models/pending_bet';
import { BookMakerService } from './bookmaker.service';
import { FancyService } from './fancy.service';
import { FancyMarket } from 'src/models/fancy.market';
import { BookmakerMarket } from 'src/models/bookmaker';
import { MarketCatalogService } from 'src/betfair/services/market-catalog.service';
import { OrderMarketDto } from 'src/betfair/dto/orderMarket.dto';

@Injectable()
export class SbOrderService {

  constructor(
    @Inject('AXIOS_POOL_INSTANCE') private readonly axios: AxiosInstance,
    private logger: LoggerService,
    private bookMakerService: BookMakerService,
    private fancyService: FancyService,
    private marketCatalogService: MarketCatalogService
  ) { }


  async getSBPendingBets(userId: string, wl: any,
    eventIds?: string,
    marketIds?: string,
    eventTypeIds?: string,
  ) {
    try {
      let userPendingBets = await this.getUserSBPendingBets(userId);
      userPendingBets = eventIds ? userPendingBets.filter(bet => bet.EVENT_ID == eventIds) : userPendingBets

      const events = eventIds?.split(",")
      if (events?.length > 0) {
        userPendingBets = userPendingBets.filter(bet =>
          events.includes(String(bet?.EVENT_ID)) || events.includes(bet?.EVENT_ID)
        );
      }
      const markets = marketIds?.split(",")
      if (markets?.length > 0)
        userPendingBets = userPendingBets.filter(bet =>
          markets.includes(String(bet?.MARKET_ID)) || markets.includes(bet?.MARKET_ID))

      const eventTypes = eventTypeIds?.split(",")
      if (eventTypes?.length > 0)
        userPendingBets = userPendingBets.filter(bet => eventTypes.includes(String(bet?.SPORT_ID)))


      return await this.getSbBetWithMarket(userPendingBets, wl);
    } catch (error) {
      this.logger.error(
        `Error fetching SB pending bets: ${error.message}`,
        SbOrderService.name
      );
      return []
    }
  }


 async getSbBetWithMarket(userPendingBets: PendingBet[], wl) {
    const pendingBetsWithDetails = await Promise.all(
      userPendingBets.map(async (bet) => {
        let matchingMarket: FancyMarket | BookmakerMarket | null = null;
        let dbMarket: OrderMarketDto | null = null;

        if (bet.BETTING_TYPE !== "LINE") {
          const bookMakerMarkets = await this.bookMakerService.getBookMakerEvent(
            bet.EVENT_ID,
            wl
          );
          matchingMarket = bookMakerMarkets?.find(
            (bm) => bm.providerId == bet.PROVIDER_ID && bm.marketId == bet.MARKET_ID
          );
        } else {
          const fancyMarkets = await this.fancyService.getFancyEvent(
            bet.EVENT_ID,
            wl,
            true
          );
          matchingMarket = fancyMarkets?.find(
            (f) => f.providerId == bet.PROVIDER_ID
          );
        }

        if (!matchingMarket) {
          dbMarket = (
            await this.marketCatalogService.fetchOrderMarkets([bet.MARKET_ID])
          )[0] as OrderMarketDto;

          if (dbMarket) {
            console.log(
              "Could not find matching market for bet:",
              bet.MARKET_ID,
              bet.PROVIDER_ID,
              bet.BETTING_TYPE,
              dbMarket?.marketId
            );
          }
        }

        // unified reference
        const sourceMarket = matchingMarket ?? dbMarket;

        return {
          ...SB_USER_PlaceBetDto.mapPendingBetToBetOrder(
            bet,
            matchingMarket?.descriptionPrefix ?? dbMarket?.description?.bettingType
          ),
          marketName: (sourceMarket as BookmakerMarket)?.name ??
            (sourceMarket as OrderMarketDto)?.marketName ??
            "Runs",
          eventName: (sourceMarket as BookmakerMarket)?.eventName ??
            (sourceMarket as OrderMarketDto)?.event?.name,
          competitionName: (sourceMarket as BookmakerMarket)?.competition?.name ??
            (sourceMarket as OrderMarketDto)?.competitionName,
          runnerName: sourceMarket?.runners?.find(
            (r) => r.selectionId == bet.SELECTION_ID
          )?.runnerName,
          // only include topic when we actually have a matching market
          ...(matchingMarket
            ? {
              topic: (matchingMarket as BookmakerMarket)?.topic ??
                (matchingMarket as FancyMarket)?.topic,
            }
            : {}),
          stakeMatched:bet?.STAKE_MATCHED? Number(bet?.STAKE_MATCHED):0,
          stakeRemaining:bet?.STAKE_REMAINING? Number(bet?.STAKE_REMAINING):0,
        };
      })
    );



    // Filter out any null results
    return pendingBetsWithDetails.filter(Boolean);
  }

  private async getUserSBPendingBets(userId: string) {
    const url = `${process.env.API_SERVER_URL}/v1/api/bf_placebet/user_pending/SB/${userId}`
    try {
      const userMarketResponse = await this.axios.get(url);
      return (userMarketResponse?.data?.result || []) as PendingBet[];
    } catch (error) {
      this.logger.error(`Error get SB pending bets from api service url: ${url}, ${error.message}`, SbOrderService.name);
    }
  }


}














