import { PendingBet } from "src/models/pending_bet";



export class PendingUserOrderBetDto {
    id: string;
    marketId: string;
    selectionId: number;
    side: string;
    size: number;
    price: number;
    averagePriceMatched: number;
    status: string;
    marketName: string;
    eventName: string;
    competitionName: string;
    runnerName: string;
    bettingType: string;
    potentialProfit: number;
    potentialLoss: number;
    provider: string;
    sizeMatched: number;
    sizeRemaining: number;
    customerOrderRef: string;
    betId: string;
    serviceId: string;
    providerId: string;
    placedDate: string;

    constructor(init?: Partial<PendingUserOrderBetDto>) {
        Object.assign(this, init);
    }

    static mapPendingBetToBetOrder(bet: PendingBet): PendingUserOrderBetDto {

        return new PendingUserOrderBetDto({
            id: bet.ID,
            marketId: bet.MARKET_ID,
            selectionId: bet.SELECTION_ID,
            side: bet.SIDE,
            size: bet.SIZE,
            price: bet.PRICE,
            // averagePriceMatched: bet.PRICE_MATCHED,
            status: bet.STATUS,
            bettingType: bet.BETTING_TYPE,
            potentialProfit: bet.POTENTIAL_PROFIT,
            potentialLoss: bet.POTENTIAL_LOSS,
            // sizeMatched: bet.SIZE_MATCHED,
            // sizeRemaining: bet.SIZE_REMAINING,
            customerOrderRef: bet.ID,
            betId: bet.BF_BET_ID,
            provider: bet.PROVIDER,
            serviceId: bet.SERVICE_ID,
            providerId: bet.PROVIDER_ID,
            placedDate: bet?.PLACED_ON
        });
    }
}