export class PendingBet {
    ID: string;
    BF_BET_ID: string;
    BF_ACCOUNT: string;
    EVENT_ID: string;
    SPORT_ID: number;
    MARKET_ID: string;
    SIZE: number;
    PRICE_MATCHED?: number;
    POTENTIAL_PROFIT?: number;
    SIZE_MATCHED: number;
    POTENTIAL_LOSS?: number;
    SELECTION_ID?: number
    SIDE: Side;
    STATUS: string;
    SIZE_REMAINING?: number
    PROVIDER: string;
    PRICE: number;
    BETTING_TYPE: string;
    SERVICE_ID: string
    PROVIDER_ID: string;
    PLACED_ON: string;
    F_ODDS?: number;
    MATCHED_ON?: string;
    HANDICAP?: number;
    SIZE_LAPSED?: number;
    PERSISTENCE_TYPE?: string;
    NORMALIZED_PRICE: number;
    USER_ID?: string;
    STAKE_MATCHED?: string;
    STAKE_REMAINING?: string;
}


export enum Side {
    BACK = "BACK",
    LAY = "LAY"
}

