import { Injectable } from '@nestjs/common';
import axios from 'axios';
import { PendingUserOrderBetDto } from 'src/betfair/dto/PendingUserDBOrderBetDto';
import { LoggerService } from 'src/common/logger.service';
import { PendingBet } from 'src/models/pending_bet';
import { BookMakerService } from './bookmaker.service';


@Injectable()
export class SbOrderService {

  constructor(
    private logger: LoggerService,
    private bookMakerService: BookMakerService
  ) { }


  async getSBPendingBets(userId: string, wl: any) {
    try {
      let userPendingBets = await this.getUserSBPendingBets(userId);
      userPendingBets = userPendingBets.filter(bet => bet.BETTING_TYPE != "LINE");
      const pendingBetsWithDetails = await Promise.all(
        userPendingBets.map(async (bet) => {
          const bookMakerMarkets = await this.bookMakerService.getBookMakerEvent(bet.EVENT_ID, wl);
          const matchingMarket = bookMakerMarkets?.find(bm => bm.providerId == bet.PROVIDER_ID);

          if (!matchingMarket) return null;

          return {
            ...PendingUserOrderBetDto.mapPendingBetToBetOrder(bet),
            marketName: matchingMarket.name,
            eventName: matchingMarket.eventName,
            competitionName: matchingMarket.competition?.name,
            runnerName: matchingMarket.runners?.find(r => r.selectionId == bet.SELECTION_ID)?.runnerName
          };
        })
      );

      // Filter out any null results
      return pendingBetsWithDetails.filter(Boolean);
    } catch (error) {
      this.logger.error(
        `Error fetching SB pending bets: ${error.message}`,
        SbOrderService.name
      );
      return []
    }
  }


  private async getUserSBPendingBets(userId: string) {
    const url = `${process.env.API_SERVER_URL}/v1/api/bf_placebet/user_pending/SB/${userId}`
    try {
      const userMarketResponse = await axios.get(url);
      return (userMarketResponse?.data?.result || []) as PendingBet[];
    } catch (error) {
      this.logger.error(`Error get SB pending bets from api service url: ${url}, ${error.message}`, SbOrderService.name);
    }
  }


}














