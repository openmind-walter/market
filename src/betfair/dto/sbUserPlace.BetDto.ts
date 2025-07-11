import { PendingBet } from "src/models/pending_bet";



export class SB_USER_PlaceBetDto {
    betId: string;
    marketId: string;
    selectionId: number;
    side: string;
    averagePriceMatched: number;
    marketName: string;
    eventName: string;
    competitionName: string;
    runnerName: string;
    bettingType: string;
    descriptionPrefix: string;
    potentialProfit: number;
    potentialLoss: number;
    betSize: number;
    provider: string;
    sizeMatched: number;
    sizeRemaining: number;
    customerOrderRef: string;
    serviceId: string;
    providerId: string;
    placedDate: string;
    matchedDate: string;
    eventId: string;
    eventTypeId: string;
    handicap: number;
    sizeVoided: number;
    sizeLapsed: number;
    sizeCancelled: number;
    status: string;
    priceSize: {
        price: number,
        size: number
    };
    fOdds?: number;
    dfOdds?: number;
    tOdds?: number;

    constructor(init?: Partial<SB_USER_PlaceBetDto>) {
        Object.assign(this, init);
    }

    static mapPendingBetToBetOrder(bet: PendingBet, descriptionPrefix): SB_USER_PlaceBetDto {

        return new SB_USER_PlaceBetDto({
            betId: bet.BF_BET_ID,
            marketId: bet.MARKET_ID,
            selectionId: bet.SELECTION_ID,
            eventId: bet.EVENT_ID,
            eventTypeId: `${bet.SPORT_ID}`,
            side: bet.SIDE,
            priceSize: {
                size: Number(bet.SIZE),
                price: Number(bet.PRICE),
            },
            fOdds: bet?.F_ODDS,
            dfOdds: bet.PROVIDER_ID == '0' ? bet?.F_ODDS : Math.round((Number(bet.F_ODDS) - 1) * 100),
            tOdds: Math.round((Number(bet.F_ODDS) - 1) * 100),
            handicap: 0,
            averagePriceMatched: bet.PRICE,
            bettingType: bet.BETTING_TYPE,
            descriptionPrefix,
            potentialProfit: bet.POTENTIAL_PROFIT,
            potentialLoss: bet.POTENTIAL_LOSS,
            betSize: bet.SIZE,
            sizeMatched: Number(bet.SIZE),
            sizeVoided: 0,
            sizeLapsed: 0,
            sizeCancelled: 0,
            sizeRemaining: Number(bet.SIZE_REMAINING),
            customerOrderRef: `${bet.ID}`,
            provider: bet.PROVIDER,
            serviceId: bet.SERVICE_ID,
            providerId: bet.PROVIDER_ID,
            placedDate: bet?.PLACED_ON,
            matchedDate: bet?.MATCHED_ON ?? bet?.PLACED_ON,
            status: "EXECUTION_COMPLETE"

        });
    }
}
