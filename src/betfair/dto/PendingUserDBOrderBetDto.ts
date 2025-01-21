import { PendingBet } from "src/models/pending_bet";



export class PendingUserOrderBetDto {
    id: string;
    marketId: string;
    selectionId: number;
    side: string;
    size: number;
    price: number;
    averagePriceMatched: number;
    marketName: string;
    eventName: string;
    competitionName: string;
    runnerName: string;
    bettingType: string;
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

    constructor(init?: Partial<PendingUserOrderBetDto>) {
        Object.assign(this, init);
    }

    static mapPendingBetToBetOrder(bet: PendingBet): PendingUserOrderBetDto {

        return new PendingUserOrderBetDto({
            id: bet.ID,
            marketId: bet.MARKET_ID,
            selectionId: bet.SELECTION_ID,
            eventId: bet.EVENT_ID,
            side: bet.SIDE,
            size: bet.SIZE,
            price: bet.PRICE,
            averagePriceMatched: bet.PRICE,
            bettingType: bet.BETTING_TYPE,
            potentialProfit: bet.POTENTIAL_PROFIT,
            potentialLoss: bet.POTENTIAL_LOSS,
            betSize: bet.SIZE,
            sizeMatched: bet.SIZE,
            sizeRemaining: bet.SIZE_REMAINING,
            customerOrderRef: bet.ID,
            provider: bet.PROVIDER,
            serviceId: bet.SERVICE_ID,
            providerId: bet.PROVIDER_ID,
            placedDate: bet?.PLACED_ON,
            matchedDate: bet.PLACED_ON
        });
    }
}